"""Cerca foto CC0 / pubblico dominio su Wikimedia Commons e scarica le anteprime.
Uso: cerca.py tema1 tema2 ...   (senza argomenti: tutti). Riprende da dove era rimasto."""
import os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *

QUANTI = 60
NO = re.compile(r"portrait of|self.?portrait|woman|women|\bman\b|\bmen\b|girl|\bboy|child|people|person|face|selfie|"
                r"model|wedding|bride|logo|brand|poster|advert|sign\b|map of|diagram|chart|scan|page|stamp|banknote|"
                r"engraving|lithograph|drawing|nude|soldier|army|president|minister", re.I)
BAD_CAT = re.compile(r"license review needed|deletion request|copyright violation|without a license|"
                     r"no permission|disputed|personality rights", re.I)

def testo(h):
    return re.sub(r"<[^>]+>", "", h or "").strip()

def pagine(query):
    r = api({"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 50,
             "gsrsearch": f"{query} haswbstatement:P275=Q6938433 filetype:bitmap", "prop": "imageinfo",
             "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 330})
    return sorted(r.get("query", {}).get("pages", {}).values(), key=lambda p: p["index"])

def candidati(tema, visti):
    gruppi = []
    # prima le importazioni da archivi fotografici, di solito di qualità migliore
    for q in [f"{tema['query'][0]} unsplash"] + tema["query"] + [f"{tema['query'][1]} pixabay"]:
        g = []
        for p in pagine(q):
            if "imageinfo" not in p:
                continue
            i = p["imageinfo"][0]
            m = i.get("extmetadata", {})
            lic = testo(m.get("LicenseShortName", {}).get("value"))
            cat = m.get("Categories", {}).get("value", "")
            if (p["pageid"] in visti or i.get("mime") != "image/jpeg" or i["width"] < 1280
                    or not 1.15 <= i["width"] / i["height"] <= 1.9
                    or not re.match(r"(cc0|public domain)", lic, re.I)
                    or NO.search(p["title"]) or BAD_CAT.search(cat) or m.get("Restrictions", {}).get("value")):
                continue
            visti.add(p["pageid"])
            g.append({"pageid": p["pageid"], "titolo": p["title"][5:], "autore": testo(m.get("Artist", {}).get("value"))[:80],
                      "licenza": lic, "pagina": i["descriptionurl"], "originale": i["url"], "thumb": i["thumburl"],
                      "w": i["width"], "h": i["height"]})
        gruppi.append(g)
        time.sleep(0.5)
    scelti = []
    while any(gruppi) and len(scelti) < QUANTI:
        for g in gruppi:
            if g and len(scelti) < QUANTI:
                scelti.append(g.pop(0))
    return scelti

def main():
    voluti = sys.argv[1:]
    visti = set()
    for f in os.listdir(f"{LAVORO}/candidati"):
        if f.endswith(".json"):
            visti |= {c["pageid"] for c in leggi(f"{LAVORO}/candidati/{f}")}
    for t in temi():
        if voluti and t["id"] not in voluti:
            continue
        percorso = f"{LAVORO}/candidati/{t['id']}.json"
        elenco = leggi(percorso)
        if elenco is None:
            elenco = candidati(t, visti)
            salva(percorso, elenco)
        ko = 0
        for c in elenco:
            f = f"{LAVORO}/anteprime/{int(c['pageid'])}.jpg"
            if os.path.exists(f):
                continue
            try:
                dati = scarica(c["thumb"])
                open(f, "wb").write(dati)
            except Exception as e:
                ko += 1
                print("  fallita", c["pageid"], e, flush=True)
            time.sleep(0.4)
        print(t["id"], "candidati", len(elenco), "fallite", ko, flush=True)

if __name__ == "__main__":
    main()
