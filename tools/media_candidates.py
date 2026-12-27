#!/usr/bin/env python3
"""Download candidate images (with source + licence) and build labelled contact sheets for user approval.

Input JSON: {"groups": [{"name": "...", "items": [{"id": "H1", "label": "...", "url": "https://...", "source": "page url", "license": "..."}]}]}
Output: cand_out/<group>.jpg sheets + cand_out/full/<id>.<ext> originals + cand_out/manifest.json.
Runs in GitHub Actions (hosts like Wikimedia/Pexels are reachable there). Nothing is used in a video until approved.
"""
import json, sys, io, re, time
from pathlib import Path
import urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageOps

UA = {"User-Agent": "cloud-video-studio media-candidates/1.0 (GitHub Actions)"}
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONTB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def get(url):
    """Fetch politely: on 429 / 503 wait as long as the server asks (Retry-After) before the next try."""
    for i in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            err = e
            headers = getattr(e, "headers", None)
            wait = headers.get("Retry-After", "") if headers else ""
            time.sleep(min(int(wait), 90) + 1 if wait.isdigit() else 3 * (i + 1))
    raise err


LIC_OK = ("cc0", "public domain", "pd", "cc by", "cc-by", "godl")  # godl = Government Open Data License India (PMO and PIB photos)
LIC_BAD = ("nc", "nd")

def expand_queries(spec):
    """Items with "query" are searched on Wikimedia Commons; the top `count` free-licence bitmaps become candidates."""
    import urllib.parse
    for g in spec["groups"]:
        new = []
        for it in g["items"]:
            if "query" not in it:
                new.append(it); continue
            q = urllib.parse.urlencode({"action": "query", "generator": "search", "gsrsearch": it["query"] + " filetype:bitmap",
                 "gsrnamespace": "6", "gsrlimit": "25", "prop": "imageinfo", "iiprop": "url|size|extmetadata",
                 "iiurlwidth": "1800", "format": "json"})
            try:
                for _ in range(5):  # a busy API answers 200 with an error body and no "query"
                    data = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q)); time.sleep(2)
                    if "query" in data:
                        break
                    print("no result yet for", it["query"], str(data)[:160], flush=True); time.sleep(15)
            except Exception as e:  # noqa: BLE001
                print("search failed", it["query"], e); continue
            pages = sorted(((data.get("query") or {}).get("pages") or {}).values(), key=lambda p: p.get("index", 999))
            k = 0
            for pg in pages:
                info = (pg.get("imageinfo") or [{}])[0]; em = info.get("extmetadata") or {}
                lic = re.sub("<[^>]+>", "", str((em.get("LicenseShortName") or {}).get("value", "")))
                ll = lic.lower()
                print('  hit', it['id'], pg.get('title', '')[5:80], info.get('width'), lic, flush=True)
                if not any(x in ll for x in LIC_OK) or any(re.search(r"\b" + b + r"\b", ll) for b in LIC_BAD):
                    continue
                if int(info.get("width") or 0) < it.get("min_width", 900):
                    continue
                k += 1
                artist = re.sub("<[^>]+>", "", str((em.get("Artist") or {}).get("value", ""))).strip()
                new.append({"id": f"{it['id']}{k}", "label": pg.get("title", "")[5:60], "url": info.get("thumburl") or info["url"],
                            "source": info.get("descriptionurl", ""), "license": lic, "credit": artist[:80]})
                if k >= it.get("count", 4):
                    break
        g["items"] = new
    return spec

def main(path):
    spec = expand_queries(json.loads(Path(path).read_text(encoding="utf-8")))
    out = Path("cand_out"); (out / "full").mkdir(parents=True, exist_ok=True)
    f = ImageFont.truetype(FONT, 20); fb = ImageFont.truetype(FONTB, 26); ft = ImageFont.truetype(FONTB, 34)
    manifest = []
    for g in spec["groups"]:
        TW, TH, cols = 420, 560, 4
        items = g["items"]; rows = (len(items) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * (TW + 20) + 20, 80 + rows * (TH + 110)), "#0b0e18")
        d = ImageDraw.Draw(sheet); d.text((20, 22), g["name"], font=ft, fill="white")
        for k, it in enumerate(items):
            x = 20 + (k % cols) * (TW + 20); y = 80 + (k // cols) * (TH + 110)
            rec = dict(it)
            try:
                data = get(it["url"]); im = Image.open(io.BytesIO(data)); im.load()
                if im.mode in ("RGBA", "LA", "P"):
                    bg = Image.new("RGB", im.size, "#ffffff"); im = im.convert("RGBA"); bg.paste(im, mask=im.split()[-1]); im = bg
                im = im.convert("RGB"); rec["size"] = f"{im.width}x{im.height}"
                ext = "jpg"; im.save(out / "full" / f"{it['id']}.{ext}", quality=95)
                fit = it.get("fit", "cover")
                tile = ImageOps.fit(im, (TW, TH), Image.LANCZOS, centering=(0.5, 0.35)) if fit == "cover" else ImageOps.pad(im, (TW, TH), Image.LANCZOS, color="#ffffff")
                sheet.paste(tile, (x, y))
            except Exception as e:  # noqa: BLE001
                rec["error"] = str(e)[:200]; rec["size"] = "FAILED"
                d.rectangle([x, y, x + TW, y + TH], outline="#ff3b47", width=3); d.text((x + 20, y + 20), "download failed", font=f, fill="#ff3b47")
            d.rectangle([x, y, x + 64, y + 40], fill="#FFC531"); d.text((x + 8, y + 6), it["id"], font=fb, fill="#0b0e18")
            d.text((x, y + TH + 8), it["label"][:38], font=fb, fill="white")
            d.text((x, y + TH + 44), f"{rec['size']}  {it.get('license','')}"[:44], font=f, fill="#FFC531" if rec["size"] != "FAILED" else "#ff3b47")
            d.text((x, y + TH + 72), it.get("credit", "")[:44], font=f, fill="#aab")
            manifest.append(rec)
        name = re.sub(r"[^a-z0-9]+", "_", g["name"].lower()).strip("_")[:40]
        sheet.save(out / f"{name}.jpg", quality=90)
        print("sheet", name, flush=True)
    (out / "manifest.json").write_text(json.dumps(manifest, indent=1, ensure_ascii=False), encoding="utf-8")
    bad = [m["id"] for m in manifest if m.get("size") == "FAILED"]
    print("failed:", bad)

if __name__ == "__main__":
    main(sys.argv[1])
