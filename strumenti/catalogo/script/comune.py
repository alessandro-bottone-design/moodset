"""Funzioni condivise. Eseguire con: SSL_CERT_FILE=/etc/ssl/cert.pem python3 -I <script>"""
import json, os, re, time, unicodedata, urllib.request, urllib.parse, urllib.error

FOTO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # strumenti/catalogo: temi, scelte, catalogo.json
PROGETTO = os.path.dirname(os.path.dirname(FOTO))  # radice del progetto
LAVORO = os.path.join(PROGETTO, "archivio", "foto-catalogo")  # originali, anteprime, candidati
WEBP = os.path.join(PROGETTO, "public", "foto")  # webp servite dal sito
UA = {"User-Agent": "moodset-prototype/0.1"}

def norm(s):
    s = unicodedata.normalize("NFD", s.lower().strip())
    return re.sub(r"\s+", " ", "".join(c for c in s if not unicodedata.combining(c)))

def temi():
    out = []
    for r in open(f"{FOTO}/temi.txt", encoding="utf-8"):
        if r.strip():
            i, q, p = r.strip().split("|")
            out.append({"id": i, "query": [x.strip() for x in q.split(";")], "parole": [x.strip() for x in p.split(",")]})
    return out

def scarica(url, tentativi=6):
    for k in range(tentativi):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or k == tentativi - 1:
                raise
            attesa = e.headers.get("Retry-After")
            time.sleep(int(attesa) if attesa and attesa.isdigit() else 15 * (k + 1))
        except Exception:
            if k == tentativi - 1:
                raise
            time.sleep(5 * (k + 1))

def api(par):
    return json.loads(scarica("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(par)))

def leggi(percorso, base=None):
    return json.load(open(percorso, encoding="utf-8")) if os.path.exists(percorso) else base

def salva(percorso, dati):
    with open(percorso + ".tmp", "w", encoding="utf-8") as f:
        json.dump(dati, f, ensure_ascii=False, indent=1)
    os.replace(percorso + ".tmp", percorso)

# Le foto importate da 500px hanno la filigrana: il titolo finisce con "(numero di 8-10 cifre).jpg"
FILIGRANA = __import__("re").compile(r"\(\d{8,10}\)\.jpe?g$", 2)
