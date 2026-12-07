"""Scrive documenti/design/crediti-foto.md, a partire da catalogo.json."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *

cat = leggi(f"{FOTO}/catalogo.json", [])
ids = [t["id"] for t in temi()]
cat.sort(key=lambda c: (ids.index(c["tema"]), c["pageid"]))

def pulito(s):
    return " ".join(str(s).split()).replace("|", "/").replace("[", "(").replace("]", ")")

righe = ["# MOODSET: crediti delle foto", "",
         f"{len(cat)} foto da Wikimedia Commons, indicate sulle rispettive pagine come CC0 o di pubblico dominio.",
         "Le foto sono state ritagliate in 4:3 e ridotte a 760×570.", "",
         "La licenza è quella letta dai dati della pagina al momento del download. Volti riconoscibili e marchi sono stati",
         "controllati a vista sulle anteprime: qualche errore può essere passato. Non è una garanzia legale."]
for tema in ids:
    gruppo = [c for c in cat if c["tema"] == tema]
    if not gruppo:
        continue
    righe += ["", f"## {tema} ({len(gruppo)})", "", "| Foto | Autore | Licenza |", "|---|---|---|"]
    for c in gruppo:
        righe.append(f"| [{pulito(c['titolo'])}](<{c['pagina']}>) | {pulito(c['autore']) or 'non indicato'} | {pulito(c['licenza'])} |")
open(os.path.join(PROGETTO, "documenti", "design", "crediti-foto.md"), "w", encoding="utf-8").write("\n".join(righe) + "\n")
print("crediti", len(cat), "foto,", len({c["tema"] for c in cat}), "temi")
