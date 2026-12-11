"""Crea un foglio numerato (JPG) con i candidati di un tema, per il controllo a vista.
Uso: fogli.py cartella_uscita tema1 tema2 ..."""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *

W, H, COL = 220, 165, 6
CIFRE = {"0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111",
         "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001",
         "8": "111101111101111", "9": "111101111001111"}

def pixel(percorso):
    return subprocess.run(["ffmpeg", "-v", "error", "-i", percorso, "-vf",
                           f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}",
                           "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                          capture_output=True, check=True).stdout

def rett(tela, tw, x, y, w, h, colore):
    for r in range(y, y + h):
        tela[(r * tw + x) * 3:(r * tw + x + w) * 3] = bytes(colore) * w

def numero(tela, tw, x, y, n, s=4):
    t = str(n)
    rett(tela, tw, x, y, len(t) * 4 * s + s, 7 * s, (0, 0, 0))
    for k, ch in enumerate(t):
        for p, bit in enumerate(CIFRE[ch]):
            if bit == "1":
                rett(tela, tw, x + s + k * 4 * s + (p % 3) * s, y + s + (p // 3) * s, s, s, (255, 255, 255))

uscita = sys.argv[1]
for tema in sys.argv[2:]:
    elenco = leggi(f"{LAVORO}/candidati/{tema}.json", [])
    righe = (len(elenco) + COL - 1) // COL
    tw, th = COL * (W + 4), righe * (H + 4)
    tela = bytearray(b"\xff" * (tw * th * 3))
    for i, c in enumerate(elenco):
        f = f"{LAVORO}/anteprime/{int(c['pageid'])}.jpg"
        if not os.path.exists(f) or FILIGRANA.search(c["titolo"]):
            continue
        px = pixel(f)
        x, y = (i % COL) * (W + 4), (i // COL) * (H + 4)
        for r in range(H):
            tela[((y + r) * tw + x) * 3:((y + r) * tw + x + W) * 3] = px[r * W * 3:(r + 1) * W * 3]
        numero(tela, tw, x, y, i)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{tw}x{th}", "-i", "-",
                    "-q:v", "5", f"{uscita}/{tema}.jpg"], input=bytes(tela), check=True)
    print(tema, len(elenco))
