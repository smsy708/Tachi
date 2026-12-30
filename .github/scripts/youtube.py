"""support.json の youtube（feed がチャンネルID）を見て、全員の新しい動画を youtube.json に書く。
ショートは除く。取れないチャンネルがあったときは、そのチャンネルだけ前回の内容を残す。"""
import json, time, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "youtube.json"
COUNT = 10
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def feed(cid):
    url = "https://www.youtube.com/feeds/videos.xml?channel_id=" + cid
    for n in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            return ET.fromstring(urllib.request.urlopen(req, timeout=20).read())
        except Exception as e:
            err = e
            time.sleep(5 * (n + 1))
    raise err


old = json.loads(OUT.read_text(encoding="utf-8"))["items"] if OUT.exists() else []
items, failed = [], 0
for ch in json.loads((ROOT / "support.json").read_text(encoding="utf-8"))["youtube"]:
    who = ch["who"]
    try:
        for e in feed(ch["feed"]).findall("a:entry", NS):
            if "/shorts/" in e.find("a:link", NS).get("href"):
                continue
            items.append({"who": who, "id": e.findtext("yt:videoId", namespaces=NS),
                          "title": e.findtext("a:title", namespaces=NS).strip(),
                          "at": e.findtext("a:published", namespaces=NS)})
    except Exception as e:
        failed += 1
        print("取得できず:", ch["feed"], e)
        items += [x for x in old if x["who"] == who]
items = sorted(items, key=lambda x: x["at"], reverse=True)[:COUNT]
if len(items) < COUNT:
    raise SystemExit("件数が足りないので書き換えません")
if items != old:
    OUT.write_text(json.dumps({"items": items}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("更新しました")
else:
    print("変化なし")
if failed == 5:
    raise SystemExit("どのチャンネルも取得できませんでした")
