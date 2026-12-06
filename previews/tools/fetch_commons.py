"""Fetch sample CC images from Wikimedia Commons for template previews."""
import json, os, re, sys, time, urllib.parse, urllib.request
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "TemplatePreviewFetcher/1.1 (GitHub Actions; low-volume, one-off)"}
def get(url, tries=5):
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or i == tries-1: raise
            time.sleep(8 * (i+1))
import urllib.error
QUERIES = {
  "prasads_imax": "Prasads IMAX Hyderabad",
  "ramoji": "Ramoji Film City",
  "chiranjeevi": "Chiranjeevi",
  "prabhas": "Prabhas actor",
  "ntr_sr": "N. T. Rama Rao",
  "savitri": "Savitri actress",
  "single_screen": "cinema auditorium seats",
  "theatre_facade": "cinema theatre Hyderabad",
  "projector": "35mm film projector",
  "film_camera": "Arri film camera",
  "servers": "data center server racks",
  "robot": "humanoid robot",
  "film_shoot": "film shooting India set",
  "crowd_theatre": "audience cinema hall",
  "film_reel": "film reel",
  "hyderabad": "Hyderabad skyline",
  "gpu": "Nvidia GPU",
  "dubbing": "recording studio microphone",
}
meta = {}
for key, q in QUERIES.items():
    p = {"action":"query","format":"json","generator":"search","gsrnamespace":"6",
         "gsrsearch": q + " filetype:bitmap","gsrlimit":"6","prop":"imageinfo",
         "iiprop":"url|extmetadata|size","iiurlwidth":"1600"}
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)
    try:
        d = json.loads(get(url))
    except Exception as e:
        print("fail", key, e); continue
    pages = sorted(d.get("query",{}).get("pages",{}).values(), key=lambda x: x.get("index",99))
    n = 0
    for pg in pages:
        ii = (pg.get("imageinfo") or [{}])[0]
        if ii.get("width",0) < 900: continue
        em = ii.get("extmetadata",{})
        lic = em.get("LicenseShortName",{}).get("value","")
        art = re.sub("<[^>]+>","",em.get("Artist",{}).get("value",""))[:80]
        src = ii.get("thumburl") or ii.get("url")
        fn = f"{key}_{n}.jpg"
        try:
            data = get(src)
            open(os.path.join(OUT, fn),"wb").write(data)
        except Exception as e:
            print("dl fail", fn, e); continue
        meta[fn] = {"title": pg["title"], "license": lic, "artist": art, "page": ii.get("descriptionurl")}
        n += 1; time.sleep(2.5)
        if n >= 3: break
    print(key, n); time.sleep(3)
json.dump(meta, open(os.path.join(OUT,"credits.json"),"w"), indent=1, ensure_ascii=False)
