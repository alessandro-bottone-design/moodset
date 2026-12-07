"""Aggiorna la cartella github-pages/ con il tool e i crediti delle foto.
Non pubblica e non cancella nulla: scrive solo i quattro file elencati sotto."""
import os, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *

USCITA = os.path.join(PROGETTO, "github-pages")
HTML = os.path.join(PROGETTO, "moodset.html")
LIMITE = 100 * 1024 * 1024  # GitHub rifiuta file più grandi di 100 MiB

README = """# MOODSET

Da una parola o un'emozione a una moodboard: 3 direzioni, 5 immagini, 5 colori, un PNG 1920×1080.

Prototipo realizzato per un progetto universitario di UI/UX. Dati di esempio, nessun login, nessun salvataggio.

- L'app è tutta in `index.html`, con le foto incorporate: la prima apertura può richiedere diversi secondi.
- L'unica risorsa esterna sono i font di Google Fonts; senza rete restano i font di sistema.
- Foto da Wikimedia Commons, CC0 o pubblico dominio: [crediti](CREDITI.md).
"""

def main():
    testo = open(HTML, encoding="utf-8").read()
    if 'id="indice"' not in testo:
        sys.exit("moodset.html è senza foto: lanciate prima script/incorpora.py")
    if os.path.getsize(HTML) >= LIMITE:
        sys.exit("moodset.html supera i 100 MiB: GitHub lo rifiuterebbe")
    crediti = open(os.path.join(PROGETTO, "documenti", "design", "crediti-foto.md"), encoding="utf-8").read()
    os.makedirs(USCITA, exist_ok=True)
    shutil.copyfile(HTML, os.path.join(USCITA, "index.html"))
    for nome, contenuto in (("README.md", README), ("CREDITI.md", crediti), (".nojekyll", "")):
        with open(os.path.join(USCITA, nome), "w", encoding="utf-8") as f:
            f.write(contenuto)
    for nome in sorted(os.listdir(USCITA)):
        print(f"{nome:12} {os.path.getsize(os.path.join(USCITA, nome)):>12,} byte")

main()
