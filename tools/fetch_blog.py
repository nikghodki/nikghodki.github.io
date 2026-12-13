#!/usr/bin/env python3
"""Fetch published Medium posts into data/posts.json.

Set MEDIUM_HANDLE below to the handle in your Medium profile URL
(the part after medium.com/@). The weekly GitHub Action runs this
automatically once the handle is set.
"""
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

MEDIUM_HANDLE = ""  # e.g. "nikghodki" — leave empty until known
OUT = Path(__file__).resolve().parent.parent / "data" / "posts.json"
UA = "Mozilla/5.0 (compatible; profile-site-builder/1.0)"


def strip_html(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def main() -> int:
    if not MEDIUM_HANDLE:
        print("MEDIUM_HANDLE is not set in tools/fetch_blog.py — nothing to do.", file=sys.stderr)
        return 0
    url = f"https://medium.com/feed/@{MEDIUM_HANDLE}"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        tree = ET.parse(resp)
    posts = []
    for item in tree.getroot().iter("item"):
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        pub = (item.findtext("pubDate") or "").strip()
        desc = strip_html(item.findtext("description") or "")[:180]
        if title:
            posts.append({"title": title, "link": link, "date": pub, "excerpt": desc})
    OUT.write_text(json.dumps({"handle": MEDIUM_HANDLE, "posts": posts}, indent=2) + "\n")
    print(f"Wrote {len(posts)} posts to {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())