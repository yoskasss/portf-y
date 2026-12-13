"""Ortak yardımcılar."""
import html
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DATA = BASE.parent / "data" / "news"  # kalıcı haber arşivi (silinmez)

try:  # .env isteğe bağlı
    from dotenv import load_dotenv
    load_dotenv(BASE / ".env")
except ImportError:
    pass


def clean(s, limit=1800):
    s = re.sub(r"<[^>]+>", " ", str(s or ""))
    s = html.unescape(s)  # &amp; gibi kalıntılar; çıktıda yeniden kaçışlanır
    s = re.sub(r"\s+", " ", s).strip()
    return s[:limit]
