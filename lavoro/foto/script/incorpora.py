"""Inserisce catalogo e foto in fondo a moodset.html, tra i due segnaposto.
Uso: incorpora.py          inserisce
     incorpora.py --vuoto  toglie le foto, per modificare il codice in un file leggero"""
import base64, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *

HTML = os.path.join(PROGETTO, "moodset.html")
INIZIO, FINE = "<!--CATALOGO-INIZIO-->", "<!--CATALOGO-FINE-->"

def catalogo():
    cat = leggi(f"{FOTO}/catalogo.json", [])
    ids = [t["id"] for t in temi()]
    cat.sort(key=lambda c: (ids.index(c["tema"]), c["pageid"]))
    usati = [t for t in ids if any(c["tema"] == t for c in cat)]
    num = {c["pageid"]: n for n, c in enumerate(cat)}
    parole = {}
    def aggiungi(p, t):
        if t in usati:
            v = parole.setdefault(norm(p), [])
            if usati.index(t) not in v:
                v.append(usati.index(t))
    for t in temi():
        for p in [t["id"].replace("-", " ")] + t["parole"]:
            aggiungi(p, t["id"])
    for riga in open(f"{FOTO}/concetti.txt", encoding="utf-8"):
        if riga.strip():
            p, v = riga.strip().split("=")
            for q in p.split(","):
                for t in v.split(","):
                    aggiungi(q, t)
    principali, saltate = {}, []
    f = f"{FOTO}/direzioni.txt"
    if os.path.exists(f):
        cand = {t: leggi(f"{FOTO}/candidati/{t}.json", []) for t in ids}
        for riga in open(f, encoding="utf-8"):
            if not riga.strip():
                continue
            parola, nome, desc, elenco = riga.strip().split("|")
            foto = []
            for x in elenco.split(","):
                t, n = x.split(":")
                n = int(n)
                pid = cand[t][n]["pageid"] if n < len(cand[t]) else None
                if pid in num:
                    foto.append(num[pid])
            if len(foto) == 5:
                principali.setdefault(norm(parola), []).append([nome, desc, foto])
            else:
                saltate.append(f"{parola}/{nome}")
    principali = {p: d for p, d in principali.items() if len(d) == 3}
    indice = {"temi": usati, "parole": parole, "principali": principali,
              "foto": [[usati.index(c["tema"]), c["alt"], c["colori"]] for c in cat]}
    return cat, indice, saltate

def main():
    html = open(HTML, encoding="utf-8").read()
    prima, resto = html.split(INIZIO)
    dopo = resto.split(FINE)[1]
    with open(HTML + ".tmp", "w", encoding="utf-8") as f:
        f.write(prima + INIZIO + "\n")
        if "--vuoto" not in sys.argv:
            cat, indice, saltate = catalogo()
            testo = json.dumps(indice, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
            f.write(f'<script type="application/json" id="indice">{testo}</script>\n')
            for n, c in enumerate(cat):
                b = base64.b64encode(open(f"{FOTO}/webp/{c['pageid']}.webp", "rb").read()).decode()
                f.write(f'<script type="text/plain" id="f{n}">{b}</script>\n')
            print("foto", len(cat), "temi", len(indice["temi"]), "parole", len(indice["parole"]),
                  "parole principali", len(indice["principali"]), "direzioni saltate", saltate)
        f.write(FINE + dopo)
    os.replace(HTML + ".tmp", HTML)
    print("moodset.html", round(os.path.getsize(HTML) / 1e6, 1), "MB")

main()
