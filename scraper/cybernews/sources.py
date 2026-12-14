"""Kaynaklardan haber/zafiyet kayıtlarını çeker (yapay zekâ kullanmaz).

Her fetch fonksiyonu [(başlık, bağlantı, özet, tarih), ...] döndürür.
Hata olursa istisna fırlatır; çağıran taraf (export.py) hatayı raporlar.
"""
import json
import logging
import os
import re
import time
from datetime import datetime, timedelta, timezone
from urllib.parse import quote, urljoin

import feedparser
import requests

from .common import BASE, clean

UA = "CyberNews-Site/1.0 (security-news-aggregator)"
BROWSER_UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
              "Chrome/124.0 Safari/537.36")


def load_sources():
    return json.loads((BASE / "sources.json").read_text(encoding="utf-8"))


def level(score=None, label=""):
    """CVSS puanı veya etiketinden 'critical' / 'high' / 'medium' / 'low' / ''."""
    label = str(label or "").lower()
    if label in ("critical", "high", "medium", "low"):
        return label
    if label == "moderate":
        return "medium"
    try:
        s = float(score)
    except (TypeError, ValueError):
        return ""
    return "critical" if s >= 9 else "high" if s >= 7 else "medium" if s >= 4 else "low" if s > 0 else ""


def cve5_level(rec):
    """CVE 5 kaydındaki CVSS bilgisinden derece."""
    containers = rec.get("containers") or {}
    for c in [containers.get("cna") or {}, *(containers.get("adp") or [])]:
        for m in c.get("metrics") or []:
            for key, d in m.items():
                if key.startswith("cvss") and isinstance(d, dict):
                    found = level(d.get("baseScore"), d.get("baseSeverity"))
                    if found:
                        return found
    return ""


# ---------------------------------------------------------------- RSS
def parse_feed(content, limit=30):
    feed = feedparser.parse(content)
    out = []
    for e in feed.entries[:limit]:
        title = clean(e.get("title"), 240)
        link = e.get("link", "")
        if title and link:
            raw = e.get("summary") or e.get("description")
            m = re.search(r"CVSS rating of (\d+(?:\.\d)?)", str(raw or ""))
            out.append((title, link, clean(raw), e.get("published") or e.get("updated") or "",
                        level(m.group(1)) if m else ""))
    return out


def fetch_rss(src):
    h = {"User-Agent": UA, "Accept": "application/rss+xml, application/atom+xml, application/xml, */*"}
    error = None
    for agent in (UA, BROWSER_UA):  # bazı siteler bot kimliğini engeller
        try:
            r = requests.get(src["url"], headers={**h, "User-Agent": agent}, timeout=30)
            r.raise_for_status()
        except requests.RequestException as e:
            error = e
            continue
        out = parse_feed(r.content)
        if out:
            return out
        error = RuntimeError(f"RSS çözümlenemedi (content-type={r.headers.get('Content-Type')}, "
                             f"ilk bayt={r.content[:80]!r}) — adres RSS değil olabilir")
    raise error


# ---------------------------------------------------------------- NIST NVD (resmi API 2.0)
def fetch_nvd(src):
    end = datetime.now(timezone.utc)
    start = end - timedelta(days=int(src.get("days", 2)))
    fmt = lambda d: d.strftime("%Y-%m-%dT%H:%M:%S.000+00:00")
    headers = {"User-Agent": UA}
    if os.getenv("NVD_API_KEY"):
        headers["apiKey"] = os.getenv("NVD_API_KEY")
    params = {"pubStartDate": fmt(start), "pubEndDate": fmt(end), "resultsPerPage": 2000}
    r = None
    for attempt in range(3):  # NVD sık sık geçici 503/429 verir
        r = requests.get(src["url"], headers=headers, params=params, timeout=60)
        if r.status_code in (429, 503) and attempt < 2:
            time.sleep(8 * (attempt + 1))
            continue
        break
    r.raise_for_status()
    vulns = [v.get("cve", {}) for v in r.json().get("vulnerabilities", [])]
    vulns.sort(key=lambda c: c.get("published", ""), reverse=True)
    results = []
    for cve in vulns[: int(src.get("max_items", 30))]:
        cid = cve.get("id", "CVE")
        desc = next((d["value"] for d in cve.get("descriptions", []) if d.get("lang") == "en"), "")
        score, severity = "", ""
        for key in ("cvssMetricV40", "cvssMetricV31", "cvssMetricV30", "cvssMetricV2"):
            m = cve.get("metrics", {}).get(key)
            if m:
                d = m[0].get("cvssData", {})
                score = f" CVSS {d.get('baseScore')} ({d.get('baseSeverity') or m[0].get('baseSeverity', '')})."
                severity = level(d.get("baseScore"), d.get("baseSeverity") or m[0].get("baseSeverity"))
                break
        results.append((clean(f"{cid} — {desc}", 240), f"https://nvd.nist.gov/vuln/detail/{cid}",
                        clean(desc + score), cve.get("published", ""), severity))
    return results


# ---------------------------------------------------------------- Google Project Zero
def fetch_project_zero(src):
    """Önce olası RSS adresleri denenir; olmazsa ana sayfadaki yazı bağlantıları taranır."""
    errors = []
    for url in src.get("feed_urls", []):
        try:
            return fetch_rss({"url": url})
        except Exception as e:
            errors.append(f"{url}: {str(e)[:80]}")
    r = requests.get(src["url"], headers={"User-Agent": BROWSER_UA}, timeout=30)
    r.raise_for_status()
    out, seen = [], set()
    for href, label in re.findall(r'(?is)<a\s[^>]*?href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', r.text):
        m = re.search(r"/(20\d\d)/(\d\d)/", href)
        title = clean(label, 240)
        link = urljoin(src["url"], href)
        if not m or len(title) < 12 or link in seen:
            continue
        seen.add(link)
        out.append((title, link, "", f"{m.group(1)}-{m.group(2)}"))
    if not out:
        raise RuntimeError("RSS ve ana sayfa taraması sonuç vermedi: " + " | ".join(errors))
    return out[:30]


# ---------------------------------------------------------------- MITRE CVE
def fetch_cve_delta(src):
    """cvelistV5 deltaLog.json ~24 MB; sadece baştaki (en yeni) kısmı okunur."""
    headers = {"User-Agent": UA}
    buf = b""
    with requests.get(src["url"], headers=headers, stream=True, timeout=60) as r:
        r.raise_for_status()
        for chunk in r.iter_content(65536):
            buf += chunk
            if len(buf) >= 300_000:
                break
    text = buf.decode("utf-8", errors="ignore").lstrip()
    text = text[1:] if text.startswith("[") else text
    dec, idx, new_refs = json.JSONDecoder(), 0, []
    limit = int(src.get("max_new", 25))
    while idx < len(text) and len(new_refs) < limit:
        while idx < len(text) and text[idx] in " \r\n\t,":
            idx += 1
        if idx >= len(text) or text[idx] != "{":
            break
        try:
            entry, idx = dec.raw_decode(text, idx)
        except ValueError:
            break  # kesilmiş son kayıt
        new_refs.extend(entry.get("new", []))
    results = []
    for ref in new_refs[:limit]:
        cve_id = ref.get("cveId")
        if not cve_id:
            continue
        try:
            rec = requests.get(ref["githubLink"], headers=headers, timeout=30)
            rec.raise_for_status()
            rec = rec.json()
        except Exception as e:
            logging.info("CVE kaydı alınamadı %s: %s", cve_id, e)
            continue
        cna = rec.get("containers", {}).get("cna", {})
        desc = next((d.get("value", "") for d in cna.get("descriptions", [])
                     if d.get("lang", "").startswith("en")), "")
        aff = cna.get("affected") or [{}]
        product = f'{aff[0].get("vendor", "")} {aff[0].get("product", "")}'.strip()
        if rec.get("cveMetadata", {}).get("state") == "REJECTED" or not desc:
            continue
        title = f"{cve_id} — {clean(cna.get('title') or desc, 180)}"
        summary = clean(desc + (f" Affected product: {product}." if product else ""), 1800)
        results.append((clean(title, 240),
                        ref.get("cveOrgLink") or f"https://www.cve.org/CVERecord?id={cve_id}",
                        summary, ref.get("dateUpdated", ""), cve5_level(rec)))
    return results


# ---------------------------------------------------------------- CISA KEV
def fetch_cisa_kev(src):
    r = requests.get(src["url"], headers={"User-Agent": UA}, timeout=30)
    r.raise_for_status()
    vulns = r.json().get("vulnerabilities", [])
    # Dosya sırasına güvenme: eklenme tarihine göre EN YENİ kayıtlar.
    vulns.sort(key=lambda v: v.get("dateAdded", ""), reverse=True)
    results = []
    for v in vulns[: int(src.get("max_items", 50))]:
        cve_id = v.get("cveID", "CVE")
        title = f'{cve_id} — {v.get("vulnerabilityName", "Known exploited vulnerability")}'
        summary = (f'Vendor: {v.get("vendorProject", "Not stated")}. '
                   f'Product: {v.get("product", "Not stated")}. '
                   f'Description: {v.get("shortDescription", "")}. '
                   f'Required action: {v.get("requiredAction", "See official CISA guidance")}.')
        results.append((clean(title), f"https://nvd.nist.gov/vuln/detail/{cve_id}",
                        clean(summary), v.get("dateAdded", "")))
    return results


# ---------------------------------------------------------------- GitHub Advisory
def fetch_github(src):
    gh = {"User-Agent": UA, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"}
    if os.getenv("GITHUB_TOKEN"):
        gh["Authorization"] = f"Bearer {os.getenv('GITHUB_TOKEN')}"
    r = requests.get(src["url"], headers=gh, params={"per_page": 100}, timeout=30)
    r.raise_for_status()
    results = []
    for adv in r.json():
        ghsa = adv.get("ghsa_id") or adv.get("cve_id") or "GHSA"
        summary = clean(adv.get("summary", ""), 1800)
        results.append((clean(f"{ghsa} — {summary}", 240),
                        adv.get("html_url") or "https://github.com/advisories", summary,
                        adv.get("published_at") or adv.get("updated_at") or "",
                        level(label=adv.get("severity"))))
    return results


# ---------------------------------------------------------------- OSV.dev
def fetch_osv(src):
    base = src["url"].rstrip("/")
    per = int(src.get("per_ecosystem", 6))
    results, errors = [], []
    for eco in src.get("ecosystems", ["PyPI", "npm"]):
        try:
            lines = []
            with requests.get(f"{base}/{eco}/modified_id.csv", headers={"User-Agent": UA},
                              stream=True, timeout=40) as r:
                r.raise_for_status()
                for line in r.iter_lines(decode_unicode=True):
                    if line and "," in line:
                        lines.append(line.split(",", 1))
                    if len(lines) >= per:
                        break  # dosya yeni->eski sıralı
            for modified, vid in lines:
                rec = requests.get(f"{base}/{eco}/{vid}.json", headers={"User-Agent": UA}, timeout=30)
                rec.raise_for_status()
                rec = rec.json()
                if rec.get("withdrawn"):
                    continue
                pkgs = sorted({a.get("package", {}).get("name", "") for a in rec.get("affected", [])} - {""})
                summary = clean((rec.get("summary") or "") + " " + (rec.get("details") or ""), 1500)
                if pkgs:
                    summary += f" Affected packages ({eco}): {', '.join(pkgs[:5])}."
                aliases = ", ".join(rec.get("aliases", [])[:4])
                title = f"{vid} — {clean(rec.get('summary') or 'OSV advisory', 180)}"
                if aliases:
                    title += f" ({aliases})"
                results.append((clean(title, 240), f"https://osv.dev/vulnerability/{vid}",
                                clean(summary, 1800), modified,
                                level(label=(rec.get("database_specific") or {}).get("severity"))))
        except Exception as e:
            errors.append(f"{eco}: {e}")
    if not results and errors:
        raise RuntimeError("; ".join(errors))
    return results


# ---------------------------------------------------------------- CIRCL
def circl_record(v):
    """CIRCL farklı biçimler döndürür (CVE 5, OSV/GHSA, CSAF); kimlik ve özeti bulur."""
    meta = v.get("cveMetadata") or {}
    cna = (v.get("containers") or {}).get("cna") or {}
    doc = v.get("document") or {}  # CSAF
    vid = v.get("id") or meta.get("cveId") or (doc.get("tracking") or {}).get("id")
    if not vid:
        return None
    desc = next((d.get("value", "") for d in cna.get("descriptions", [])), "")
    note = next((n.get("text", "") for n in doc.get("notes", [])), "")
    text = v.get("summary") or v.get("details") or v.get("description") or desc or note
    head = cna.get("title") or doc.get("title") or v.get("summary") or desc
    title = f"{vid} — {clean(head, 180)}" if head else str(vid)
    published = (v.get("published") or meta.get("datePublished") or v.get("modified")
                 or (doc.get("tracking") or {}).get("current_release_date") or "")
    link = v.get("link") or f"https://vulnerability.circl.lu/vuln/{quote(str(vid), safe=':-')}"
    severity = level(label=(v.get("database_specific") or {}).get("severity")) or cve5_level(v)
    return clean(title, 240), link, clean(text), published, severity


def fetch_circl(src):
    r = requests.get(src["url"], headers={"User-Agent": UA}, timeout=30)
    r.raise_for_status()
    data = r.json()
    records = data if isinstance(data, list) else data.get("vulnerabilities", [])
    out = [rec for rec in map(circl_record, records[:30]) if rec]
    if records and not out:
        raise RuntimeError("CIRCL yanıt biçimi tanınmadı")
    return out


# ---------------------------------------------------------------- FIRST EPSS
def fetch_epss(src):
    r = requests.get(src["url"], headers={"User-Agent": UA},
                     params={"order": "!epss", "epss-gt": "0.1", "limit": 1000}, timeout=40)
    r.raise_for_status()
    min_year = datetime.now(timezone.utc).year - int(src.get("max_cve_age_years", 1))
    rows = sorted(r.json().get("data", []), key=lambda x: float(x.get("epss") or 0), reverse=True)
    results = []
    for row in rows:
        cve = row.get("cve", "")
        m = re.match(r"CVE-(\d{4})-", cve)
        if not m or int(m.group(1)) < min_year:
            continue
        p, pct = float(row.get("epss", 0)), float(row.get("percentile", 0))
        results.append((
            f"{cve} — EPSS exploitation probability {p * 100:.1f}% (percentile {pct * 100:.1f})",
            f"https://nvd.nist.gov/vuln/detail/{cve}",
            f"FIRST EPSS estimates a {p * 100:.1f}% probability that {cve} will see exploitation "
            f"activity in the next 30 days (percentile {pct * 100:.1f}, score date {row.get('date', '')}). "
            f"EPSS is a statistical estimate, not confirmation of exploitation.",
            row.get("date", "")))
        if len(results) >= int(src.get("top", 10)):
            break
    return results


HANDLERS = {
    "rss": fetch_rss, "nvd_api": fetch_nvd, "project_zero": fetch_project_zero,
    "cve_delta": fetch_cve_delta, "json_cisa_kev": fetch_cisa_kev,
    "github_advisories": fetch_github, "osv": fetch_osv,
    "json_circl_recent": fetch_circl, "epss": fetch_epss,
}


def fetch_source(src):
    """Hata olursa istisna fırlatır."""
    return HANDLERS[src["type"]](src)
