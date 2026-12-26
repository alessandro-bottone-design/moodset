"""Estrae dal moodset.html della v1 (archivio) i dati del catalogo per l'app React.
Uso: python3 -I strumenti/catalogo/script/esporta.py

Scrive src/data/catalogo.json: l'indice originale (temi, parole, principali, foto)
più "ids", dove ids[n] è l'id (= nome del file in public/foto) della foto che la v1
teneva in <script id="fN">. La mappa si ricava confrontando l'hash di ogni base64 con
i file di public/foto; poi si controlla che coincida con l'ordine usato da incorpora.py.
Le foto si caricano da /foto/<id>.webp.
Rilanciandolo si conservano le direzioni pronte ("principali") già in catalogo.json."""
import base64, hashlib, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *

HTML = os.path.join(PROGETTO, "archivio", "v1", "moodset.html")
USCITA = os.path.join(PROGETTO, "src", "data", "catalogo.json")

def main():
    hash_file = {}
    for nome in os.listdir(WEBP):
        if nome.endswith(".webp"):
            h = hashlib.sha256(open(os.path.join(WEBP, nome), "rb").read()).hexdigest()
            hash_file.setdefault(h, []).append(nome[:-5])
    indice, ids = None, {}
    with open(HTML, encoding="utf-8") as f:
        for riga in f:
            if riga.startswith('<script type="application/json" id="indice">'):
                indice = json.loads(riga[riga.index(">") + 1: riga.rindex("</script>")])
            elif riga.startswith('<script type="text/plain" id="f'):
                n = int(riga[riga.index('id="f') + 5: riga.index('">')])
                b = riga[riga.index(">") + 1: riga.rindex("</script>")].strip()
                h = hashlib.sha256(base64.b64decode(b)).hexdigest()
                ids[n] = h
    if indice is None:
        sys.exit("indice non trovato")
    n_foto = len(indice["foto"])
    errori = []
    risolti = []
    for n in range(n_foto):
        trovati = hash_file.get(ids.get(n), [])
        if len(trovati) != 1:
            errori.append((n, trovati))
        else:
            risolti.append(trovati[0])
    # Controllo incrociato con l'ordine di incorpora.py: tema, poi pageid
    if os.path.exists(f"{FOTO}/catalogo.json"):
        cat = leggi(f"{FOTO}/catalogo.json", [])
        tid = [t["id"] for t in temi()]
        cat.sort(key=lambda c: (tid.index(c["tema"]), c["pageid"]))
        atteso = [str(c["pageid"]) for c in cat]
        if atteso != risolti:
            print("ATTENZIONE: l'ordine per hash non coincide con tema+pageid", file=sys.stderr)
    if errori:
        print("foto senza file univoco:", errori[:10], "totale", len(errori), file=sys.stderr)
        sys.exit(1)
    indice["ids"] = risolti
    # le foto delle direzioni pronte sono state ritoccate a mano dopo la v1: se ci sono già, restano
    prima = leggi(USCITA, {})
    if prima.get("ids") == risolti:
        indice["principali"] = prima["principali"]
    os.makedirs(os.path.dirname(USCITA), exist_ok=True)
    with open(USCITA, "w", encoding="utf-8") as f:
        json.dump(indice, f, ensure_ascii=False, separators=(",", ":"))
    mancanti = [i for i in risolti if not os.path.exists(os.path.join(WEBP, i + ".webp"))]
    print("foto", n_foto, "ids", len(set(risolti)), "mancanti in public/foto", len(mancanti),
          "temi", len(indice["temi"]), "parole", len(indice["parole"]), "principali", len(indice["principali"]))

main()
