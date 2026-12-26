"""Temporary: photo candidates from Wikimedia Commons categories, a few minutes at most, one request at a time."""
import io, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps
UA = {"User-Agent": "cloud-video-studio-media/1.0 (GitHub Actions; photo research)"}; T0 = time.time(); BUDGET = 330
def get(u):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30) as r: return r.read()
        except Exception as e:
            w = (getattr(e, "headers", None) or {}).get("Retry-After", ""); err = e; print("wait", w, e, flush=True); time.sleep(min(int(w), 30) + 1 if w.isdigit() else 5)
    raise err
out = Path("cand_out/full"); out.mkdir(parents=True, exist_ok=True); man, tiles = [], []
for key, cats in json.load(open(sys.argv[1])).items():
    n = 0
    for cat in cats:
        if n >= 5 or time.time() - T0 > BUDGET: break
        q = urllib.parse.urlencode(dict(action="query", format="json", generator="categorymembers", gcmtitle="Category:" + cat, gcmtype="file", gcmlimit=40, prop="imageinfo", iiprop="url|size|extmetadata", iiurlwidth=1280))
        try: pages = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q)).get("query", {}).get("pages", {}).values()
        except Exception as e: print("FAIL", cat, e); continue
        print(cat, len(pages), flush=True); time.sleep(1.5)
        for p in pages:
            i = (p.get("imageinfo") or [{}])[0]; m = i.get("extmetadata") or {}; lic = re.sub("<[^>]+>", "", str(m.get("LicenseShortName", {}).get("value", "")))
            if n >= 5 or i.get("width", 0) < 1200 or not re.search(r"\.jpe?g$", p["title"], re.I) or not re.match(r"cc0|public|cc by|godl", lic, re.I): continue
            try: im = Image.open(io.BytesIO(get(i.get("thumburl") or i["url"]))).convert("RGB")
            except Exception as e: print("skip", p["title"], e); continue
            n += 1; f = f"{key}_{n}.jpg"; im.save(out / f, quality=93); tiles.append((f, ImageOps.contain(im, (300, 300)))); time.sleep(1)
            man.append(dict(file=f, page_title=p["title"], author=re.sub("<[^>]+>", "", str(m.get("Artist", {}).get("value", ""))).strip()[:80], licence=lic, source_url=i.get("descriptionurl", ""), size=[i["width"], i["height"]]))
S = Image.new("RGB", (8 * 310, 340 * max(1, -(-len(tiles) // 8))), "white"); d = ImageDraw.Draw(S)
for k, (f, t) in enumerate(tiles): S.paste(t, (k % 8 * 310, k // 8 * 340)); d.text((k % 8 * 310 + 4, k // 8 * 340 + 305), f, fill="red")
S.save("cand_out/sheet.jpg", quality=88); json.dump(man, open("cand_out/manifest.json", "w"), ensure_ascii=False, indent=1); print(len(man), "photos")
