"""Seconda ricerca per i temi deboli: aggiunge candidati in coda, senza spostare quelli già numerati.
Uso: cerca_ancora.py tema "ricerca 1" "ricerca 2" ..."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *
from cerca import candidati

tema, query = sys.argv[1], sys.argv[2:]
visti = set()
for f in os.listdir(f"{FOTO}/candidati"):
    if f.endswith(".json"):
        visti |= {c["pageid"] for c in leggi(f"{FOTO}/candidati/{f}")}
percorso = f"{FOTO}/candidati/{tema}.json"
elenco = leggi(percorso, [])
prima = len(elenco)
elenco += candidati({"query": query}, visti)
salva(percorso, elenco)
for c in elenco[prima:]:
    f = f"{FOTO}/anteprime/{int(c['pageid'])}.jpg"
    if not os.path.exists(f):
        try:
            open(f, "wb").write(scarica(c["thumb"]))
        except Exception as e:
            print("  fallita", c["pageid"], e, flush=True)
        time.sleep(0.4)
print(tema, "prima", prima, "dopo", len(elenco), flush=True)
