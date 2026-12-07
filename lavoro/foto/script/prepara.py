"""Scarica le foto scelte (larghe 1280 px), le ritaglia 4:3 in WebP 760x570 e ne calcola i colori.
Uso: prepara.py [qualita]   Riprende da dove era rimasto. Scrive catalogo.json."""
import os, subprocess, sys, time, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *

LARGO, ALTO = 760, 570
Q = sys.argv[1] if len(sys.argv) > 1 else "55"

def scelte():
    for t in temi():
        f = f"{FOTO}/scelte/{t['id']}.txt"
        if not os.path.exists(f):
            continue
        cand = leggi(f"{FOTO}/candidati/{t['id']}.json")
        for riga in open(f, encoding="utf-8"):
            if riga.strip():
                n, alt = riga.strip().split("|")
                yield t["id"], cand[int(n)], alt

def url_grandi(ids):
    out = {}
    for i in range(0, len(ids), 50):
        r = api({"action": "query", "format": "json", "pageids": "|".join(map(str, ids[i:i + 50])),
                 "prop": "imageinfo", "iiprop": "url", "iiurlwidth": 1280})
        for pid, p in r["query"]["pages"].items():
            if "imageinfo" in p:
                out[int(pid)] = p["imageinfo"][0].get("thumburl") or p["imageinfo"][0]["url"]
        time.sleep(0.5)
    return out

def misure(f):
    r = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", f], capture_output=True, text=True, check=True)
    v = [int(x.split(":")[1]) for x in r.stdout.splitlines() if "pixel" in x]
    return v[0], v[1]

def colori(f):
    """Fino a 5 colori distinti [r,g,b,peso%], dal più diffuso."""
    px = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", "scale=32:24:flags=area", "-f", "rawvideo",
                         "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    punti = [tuple(px[i:i + 3]) for i in range(0, len(px), 3)]
    dist = lambda a, b: 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2
    ordinati = sorted(punti, key=sum)
    centri = [ordinati[int((k + .5) * len(ordinati) / 8)] for k in range(8)]
    for _ in range(10):
        gruppi = [[] for _ in centri]
        for p in punti:
            gruppi[min(range(len(centri)), key=lambda k: dist(p, centri[k]))].append(p)
        centri = [tuple(sum(c) // len(g) for c in zip(*g)) if g else centri[k] for k, g in enumerate(gruppi)]
    pesati = sorted(((len(g), c) for g, c in zip(gruppi, centri) if g), reverse=True)
    out = []
    for n, c in pesati:
        if len(out) < 5 and all(dist(c, o[:3]) > 3500 for o in out):
            out.append([*c, round(100 * n / len(punti))])
    return out

def main():
    catalogo = {c["pageid"]: c for c in leggi(f"{FOTO}/catalogo.json", [])}
    tutte = list(scelte())
    mancanti = [c["pageid"] for _, c, _ in tutte if not os.path.exists(f"{FOTO}/originali/{c['pageid']}.jpg")]
    urls = url_grandi(mancanti) if mancanti else {}
    ko = []
    for k, (tema, c, alt) in enumerate(tutte, 1):
        pid = int(c["pageid"])
        orig, webp = f"{FOTO}/originali/{pid}.jpg", f"{FOTO}/webp/{pid}.webp"
        try:
            if not os.path.exists(orig):
                dati = scarica(urls[pid])
                open(orig + ".tmp", "wb").write(dati)
                os.replace(orig + ".tmp", orig)
                time.sleep(0.8)
            rifare = not os.path.exists(webp) or catalogo.get(pid, {}).get("q") != Q
            if rifare:
                w, h = misure(orig)
                cw, ch = (round(h * 4 / 3), h) if w / h > 4 / 3 else (w, round(w * 3 / 4))
                comando = ["cwebp", "-quiet", "-q", Q, "-m", "6", "-crop", str((w - cw) // 2), str((h - ch) // 2),
                           str(cw), str(ch), "-resize", str(LARGO), str(ALTO), "-metadata", "none"]
                if subprocess.run(comando + [orig, "-o", webp]).returncode:
                    # cwebp non legge i JPEG in CMYK: prima si convertono in sRGB
                    rgb = orig + ".rgb.png"
                    subprocess.run(["sips", "-s", "format", "png", "-m", "/System/Library/ColorSync/Profiles/sRGB Profile.icc",
                                    orig, "--out", rgb], capture_output=True, check=True)
                    subprocess.run(comando + [rgb, "-o", webp], check=True)
                    os.remove(rgb)
            col = colori(webp) if rifare or "colori" not in catalogo.get(pid, {}) else catalogo[pid]["colori"]
            catalogo[pid] = {"pageid": pid, "tema": tema, "alt": alt, "colori": col, "q": Q,
                             "titolo": c["titolo"], "autore": c["autore"], "licenza": c["licenza"], "pagina": c["pagina"]}
        except Exception as e:
            ko.append((tema, pid, str(e)[:120]))
        if k % 50 == 0:
            salva(f"{FOTO}/catalogo.json", list(catalogo.values()))
            print(k, "di", len(tutte), flush=True)
    voluti = {int(c["pageid"]) for _, c, _ in tutte}
    finale = [v for p, v in catalogo.items() if p in voluti]
    salva(f"{FOTO}/catalogo.json", finale)
    pesi = [os.path.getsize(f"{FOTO}/webp/{v['pageid']}.webp") for v in finale]
    print("foto", len(finale), "fallite", len(ko), "media KB", round(sum(pesi) / max(len(pesi), 1) / 1000, 1),
          "totale MB", round(sum(pesi) / 1e6, 1))
    for x in ko[:20]:
        print("  ko", *x)

main()
