"""Zet de foto's uit de ontwerp-databestanden om naar AVIF/WebP-bestanden in meerdere breedtes
en bundelt alle opgeslagen site-gegevens in site-state.js.

Gebruik (vanuit de sitemap):  python optimize.py <sitemap>
Leest:   .image-slots.state.json, .img-*.state.json, .ps-*.state.json
Schrijft: img/<hash>-<breedte>.avif|.webp, site-state.js
"""
import base64, glob, hashlib, io, json, os, sys
from PIL import Image

ROOT = sys.argv[1]
OUT = os.path.join(ROOT, "img")
WIDTHS = (400, 800, 1200)
os.makedirs(OUT, exist_ok=True)

manifest = {}  # hash -> {w, h, v: [breedtes], a: doorzichtig?}


def has_alpha(im):
    # Zelfde test als de pagina deed: >2% van de pixels (op 64px breed) is doorzichtig.
    if "A" not in im.getbands():
        return False
    W = 64
    H = max(1, round(W * im.height / im.width))
    a = im.resize((W, H)).getchannel("A")
    n = sum(1 for p in a.getdata() if p < 200)
    return n / (W * H) > 0.02


def convert(data_uri):
    raw = base64.b64decode(data_uri.split(",", 1)[1])
    h = hashlib.sha1(raw).hexdigest()[:12]
    if h in manifest:
        return "img:" + h
    im = Image.open(io.BytesIO(raw))
    im.load()
    im = im.convert("RGBA") if ("A" in im.getbands() or im.mode == "P") else im.convert("RGB")
    widths = sorted({w for w in WIDTHS if w < im.width} | {im.width})
    for w in widths:
        r = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(os.path.join(OUT, f"{h}-{w}.webp"), "WEBP", quality=80, method=6)
        r.save(os.path.join(OUT, f"{h}-{w}.avif"), "AVIF", quality=60, speed=4)
    manifest[h] = {"w": im.width, "h": im.height, "v": widths, "a": has_alpha(im)}
    return "img:" + h


def fix_value(v):
    if isinstance(v, str) and v.startswith("data:image/"):
        return convert(v)
    if isinstance(v, dict) and isinstance(v.get("u"), str) and v["u"].startswith("data:image/"):
        v = dict(v)
        v["u"] = convert(v["u"])
    return v


def read(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


# Foto's in <image-slot>s: eigen bestand per foto wint, anders het oude gedeelde bestand.
slots = {}
legacy_p = os.path.join(ROOT, ".image-slots.state.json")
legacy = read(legacy_p) if os.path.exists(legacy_p) else {}
for k, v in legacy.items():
    slots[k] = v
for p in glob.glob(os.path.join(ROOT, ".img-*.state.json")):
    slots[os.path.basename(p)[5:-11]] = read(p).get("v")
slots = {k: fix_value(v) for k, v in slots.items()}

# Overige opgeslagen gegevens (teksten, posities, losse fotolijstjes) per bestandsnaam.
state = {}
for p in glob.glob(os.path.join(ROOT, ".ps-*.state.json")):
    v = read(p).get("v")
    if isinstance(v, str) and "data:image/" in v:
        try:
            items = json.loads(v)
        except ValueError:
            items = None
        if isinstance(items, list):
            for it in items:
                for key in ("src", "alphaFor"):
                    if isinstance(it.get(key), str) and it[key].startswith("data:image/"):
                        it[key] = convert(it[key])
            v = json.dumps(items, ensure_ascii=False)
    state[os.path.basename(p)] = v

left = [k for k, v in state.items() if isinstance(v, str) and "data:image/" in v]
assert not left, f"nog data-URI's in: {left}"

with open(os.path.join(ROOT, "site-state.js"), "w", encoding="utf-8") as f:
    f.write("/* Gegenereerd door _build/optimize.py: opgeslagen site-gegevens en fotoverwijzingen. */\n")
    for name, obj in (("__ST", state), ("__IMG", slots), ("__IMGS", manifest)):
        f.write(f"window.{name}={json.dumps(obj, ensure_ascii=False, separators=(',', ':'))};\n")

print(f"{len(manifest)} unieke foto's, {len(slots)} fotovakken, {len(state)} gegevensbestanden")
