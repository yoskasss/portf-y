"""Kaynakları tarar ve YENİ haberleri arşive ekler. Sayfaları Next.js üretir.

    cd scraper
    python -m cybernews.build              # tara, yenileri ekle
    python -m cybernews.build --only nvd   # tek kaynağı dene

Arşiv: data/news/YYYY-MM-DD.jsonl (her satır bir haber). Kayıtlar yalnızca eklenir.
"""
import argparse
import hashlib
import json
import sys
from datetime import datetime
from zoneinfo import ZoneInfo

from .common import DATA
from .sources import fetch_source, load_sources

TZ = ZoneInfo("Europe/Istanbul")
SUMMARY_LIMIT = 600  # depo ve sayfa boyutu şişmesin
# Birden çok kaydın paylaşabileceği genel adresler
GENERIC_URLS = {"https://github.com/advisories", "https://vulnerability.circl.lu/"}


def item_key(source, title, url):
    raw = f"{source}|{url}" + (f"|{title}" if url in GENERIC_URLS else "")
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()


def load_archive():
    """{gün: [kayıt, ...]} — bozuk satır varsa hata verir, sessizce veri atmaz."""
    archive = {}
    for path in sorted(DATA.glob("*.jsonl")):
        with path.open(encoding="utf-8") as f:
            archive[path.stem] = [json.loads(line) for line in f if line.strip()]
    return archive


def collect(known, only=None):
    """Kaynakları tarar. Döner: (yeni kayıtlar, kaynak durumu)."""
    now = datetime.now(TZ).isoformat(timespec="seconds")
    new, status = [], {}
    for src in load_sources():
        name = src["name"]
        if only and only.lower() not in name.lower():
            continue
        try:
            items = fetch_source(src)
        except Exception as e:  # bir kaynak bozulursa diğerleri devam eder
            status[name] = "hata"
            print(f"[HATA] {name}: {str(e)[:200]}")
            continue
        added = 0
        for title, url, summary, published in items:
            key = item_key(name, title, url)
            if key in known:
                continue
            known.add(key)
            new.append({"key": key, "source": name, "title": title, "url": url,
                        "summary": (summary or "")[:SUMMARY_LIMIT],
                        "published": published or "", "added": now})
            added += 1
        status[name] = "ok" if items else "boş"
        print(f"[{'OK ' if items else 'BOŞ'}] {name}: {len(items)} kayıt, {added} yeni")
    return new, status


def append(new):
    DATA.mkdir(parents=True, exist_ok=True)
    day = new[0]["added"][:10]
    with (DATA / f"{day}.jsonl").open("a", encoding="utf-8") as f:
        for item in new:
            f.write(json.dumps(item, ensure_ascii=False) + "\n")


def main():
    ap = argparse.ArgumentParser(description="Güvenlik haber arşivini günceller")
    ap.add_argument("--only", help="Sadece adında bu metin geçen kaynakları çalıştır")
    args = ap.parse_args()

    known = {i["key"] for items in load_archive().values() for i in items}
    new, status = collect(known, args.only)
    if status and all(s == "hata" for s in status.values()):
        sys.exit("Hiçbir kaynağa ulaşılamadı.")  # GitHub hata bildirimi göndersin
    if not new:
        print("Yeni haber yok.")
        return
    append(new)
    print(f"{len(new)} yeni haber eklendi.")


if __name__ == "__main__":
    main()
