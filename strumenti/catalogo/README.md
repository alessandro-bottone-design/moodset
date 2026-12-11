# Catalogo

Strumenti per costruire il catalogo di foto dell'app. L'app non li usa: legge solo `src/data/catalogo.json` e `public/foto/`. La guida passo per passo è in [docs/sviluppo.md](../../docs/sviluppo.md); qui c'è la mappa.

| File | Cosa contiene |
|---|---|
| `temi.txt` | Un tema per riga: `id|ricerche separate da ;|parole separate da ,` |
| `scelte/<tema>.txt` | Le foto scelte a vista per ogni tema: `numero del candidato|testo alternativo` |
| `concetti.txt`, `direzioni.txt` | Liste di appoggio per parole e direzioni |
| `catalogo.json` | Metadati delle foto preparate: pageid, tema, titolo, autore, licenza, pagina. Alimenta i crediti |
| `script/comune.py` | Percorsi e funzioni condivise |
| `script/cerca.py`, `cerca_ancora.py` | Cercano candidati CC0 o di pubblico dominio su Wikimedia Commons |
| `script/fogli.py` | Fogli numerati di anteprime per scegliere a vista (serve `ffmpeg`) |
| `script/prepara.py` | Scarica le scelte, le ritaglia 4:3 in WebP 760×570 in `public/foto/` (`cwebp`) e calcola i colori |
| `script/esporta.py` | Ricava `src/data/catalogo.json` dal `moodset.html` della v1 in `archivio/` |
| `script/crediti.py` | Riscrive `docs/design/crediti-foto.md` |

Si lanciano dalla radice del progetto con `python3 -I strumenti/catalogo/script/<nome>.py`, e con `SSL_CERT_FILE=/etc/ssl/cert.pem` davanti quando scaricano da internet. Originali, anteprime e candidati finiscono in `archivio/foto-lavoro/`.

Limite da conoscere: `esporta.py` non costruisce l'indice (temi, parole, direzioni scritte a mano, colori) da questi file, ma lo prende dalla v1. Per foto nuove serve altro lavoro: vedi «Rifare il catalogo» in sviluppo.md.
