/* Genera geometrie.json, tavole.html e prove-limite.html. Uso: node genera.mjs */
import { readFileSync, writeFileSync } from "node:fs"
const qui = new URL(".", import.meta.url)
const n = Math.round
const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
const box = (p) => {
  const xs = p.map((v) => v[0]), ys = p.map((v) => v[1])
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]
}
const poli = (punti) => ({ tipo: "poligono", punti, riquadro: box(punti) })
const cerchio = (cx, cy, r) => ({ tipo: "cerchio", cx, cy, r, riquadro: [cx - r, cy - r, 2 * r, 2 * r] })
const colore = (forma, x, y, w, allinea = "left") => ({ forma, testo: { x, y, w, allinea } })

/* Griglia: tutto su colonne e fughe da 16, margini 48. */
let gx = 48
const griglia = {
  foto: [R(48, 48, 960, 760), R(1024, 376, 520, 432), R(1560, 376, 312, 208), R(1560, 600, 312, 208), R(1560, 824, 312, 208)].map(poli),
  colori: [272, 208, 160, 128, 128].map((w) => {
    const c = colore(poli(R(gx, 824, w, 136)), gx, 968, w)
    gx += w + 16
    return c
  }),
  titolo: { x: 1048, y: 48, w: 824, h: 296, corpoMax: 150, corpoMin: 40, righe: 3, ancora: "alto", allinea: "left" },
  crediti: { x: 1024, y: 824, w: 520, passo: 28, corpo: 18, allinea: "left" },
  firma: { x: 1024, y: 1032, corpo: 32, allinea: "left" },
}

/* Diagonale: un solo angolo, dx = dy / 3. Fughe orizzontali di 16. */
const ALTO = 272, BASSO = 848, DX = (BASSO - ALTO) / 3
const larghezze = [360, 680, 288, 256, 272]
let x0 = 0
const tagli = larghezze.slice(0, 4).map((w) => { const m = x0 + w + 8; x0 += w + 16; return m - 8 }) // centro fuga a metà altezza
const bordo = (i, y) => n(tagli[i] + (BASSO + ALTO) / 2 / 3 - y / 3) // x del centro fuga alla quota y
const striscia = (i, y1, y2) => poli([
  [i === 0 ? 0 : bordo(i - 1, y1) + 8, y1], [i === 4 ? 1920 : bordo(i, y1) - 8, y1],
  [i === 4 ? 1920 : bordo(i, y2) - 8, y2], [i === 0 ? 0 : bordo(i - 1, y2) + 8, y2],
])
const diagonale = {
  foto: [1, 0, 2, 3, 4].map((i) => striscia(i, ALTO, BASSO)), // la foto 0 è la dominante, in seconda striscia
  colori: [1, 0, 2, 3, 4].map((i) => {
    const forma = striscia(i, 872, 968)
    const tx = i === 0 ? 48 : forma.punti[3][0]
    const fine = i === 4 ? 1872 : forma.punti[2][0]
    return colore(forma, tx, 984, Math.min(fine - tx, 300))
  }),
  titolo: { x: 48, y: 40, w: 1344, h: 208, corpoMax: 200, corpoMin: 48, righe: 2, ancora: "centro", allinea: "left" },
  crediti: { x: 1872, y: 104, w: 400, passo: 32, corpo: 18, allinea: "right" },
  firma: { x: 1872, y: 72, corpo: 32, allinea: "right" },
}

/* Cuneo: il triangolo punta nel cerchio; sopra, sotto e a destra tre pezzi che chiudono il rettangolo (fuga 16). */
const CX = 1368, CY = 528, RG = 368, F = 16, TAGLIO = 1536
const punta = CX - RG - F, pend = (CY - 256) / punta, sc = F * Math.hypot(1, pend)
const yl = (x) => 256 + pend * x - sc
const punto = (a) => [n(CX + (RG + F) * Math.cos(a)), n(CY + (RG + F) * Math.sin(a))]
const arco = (a, b) => { const k = Math.ceil(Math.abs(b - a) / 0.06); return Array.from({ length: k + 1 }, (_, i) => punto(a + ((b - a) * i) / k)) }
let lo = Math.PI, hi = 1.5 * Math.PI // incontro tra la retta del cuneo (spostata) e il cerchio allargato
for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, p = [CX + (RG + F) * Math.cos(m), CY + (RG + F) * Math.sin(m)]; p[1] > yl(p[0]) ? (lo = m) : (hi = m) }
const sopra = [[896, 0], [TAGLIO, 0], ...arco(2 * Math.PI - Math.acos((TAGLIO - CX) / (RG + F)), lo), [896, n(yl(896))]]
const sotto = sopra.map(([x, y]) => [x, y === 0 ? 1080 : 2 * CY - y]).reverse()
const a = Math.acos((TAGLIO + F - CX) / (RG + F))
const destra = [[TAGLIO + F, 0], [1920, 0], [1920, 1080], [TAGLIO + F, 1080], ...arco(a, -a)]
const diam = [96, 88, 80, 72, 64]
const cuneo = {
  foto: [poli([[0, 256], [punta, CY], [0, 2 * CY - 256]]), cerchio(CX, CY, RG), poli(sopra), poli(destra), poli(sotto)],
  colori: diam.map((d, i) => {
    const cx = 112 + 168 * i, top = 832 - 40 * i
    return colore(cerchio(cx, top + d / 2, d / 2), cx, top + d + 8, 144, "center")
  }),
  titolo: { x: 48, y: 40, w: 816, h: 184, corpoMax: 160, corpoMin: 40, righe: 3, ancora: "alto", allinea: "left" },
  crediti: { x: 408, y: 920, w: 464, passo: 24, corpo: 18, allinea: "left" },
  firma: { x: 224, y: 1036, corpo: 28, allinea: "left" },
}

/* Fascia: foto al vivo sopra e sotto, la parola nella banda libera, a sinistra e a spaziatura normale. */
const fascia = {
  foto: [R(0, 0, 984, 360), R(1000, 0, 560, 360), R(1576, 0, 344, 360), R(0, 752, 536, 328), R(552, 752, 448, 328)].map(poli),
  colori: [200, 176, 152, 128, 104].map((w, i) =>
    colore(poli(R(1024, 752 + i * 58, w, 48)), 1240, 755 + i * 58, 180)),
  titolo: { x: 42, y: 384, w: 1836, h: 344, corpoMax: 600, corpoMin: 48, righe: 2, ancora: "centro", allinea: "pieno" },
  crediti: { x: 1440, y: 760, w: 440, passo: 32, corpo: 18, allinea: "left" },
  firma: { x: 1880, y: 1036, corpo: 32, allinea: "right" },
}

const geometrie = {
  base: [1920, 1080],
  fondo: "#F7F5F0",
  testo: "#1A1714",
  font: { "Playfair Display": { maiuscolo: false, interlinea: 1.02 }, Oswald: { maiuscolo: true, interlinea: 1.14 }, Archivo: { maiuscolo: false, interlinea: 1.08 }, "Space Mono": { maiuscolo: false, interlinea: 1.15 } },
  etichetta: { codice: 20, nome: 18, interlinea: 22 },
  composizioni: { griglia, diagonale, cuneo, fascia },
}
// JSON compatto: un elemento per riga
const json = JSON.stringify(geometrie, null, 1).replace(/\[\s+(-?\d+),\s+(-?\d+)\s+\]/g, "[$1,$2]")
writeFileSync(new URL("geometrie.json", qui), json + "\n")

/* Dati delle tavole. */
const dati = JSON.parse(readFileSync(new URL("../base/dati.json", qui)))
const autori = ["Giulia Ferraro", "Marco De Santis", "Elena Bianchi", "Jonas Lindqvist", "Sofia Marchetti",
  "Liam O'Connor", "Chiara Esposito", "Mateo Fernández", "Aiko Tanaka", "Alessandra Montefusco"]
function nomeColore(h) {
  const src = readFileSync(new URL("../../../../src/lib/direzioni/palette.ts", qui), "utf8")
  const f = src.slice(src.indexOf("export function nomeColore"), src.indexOf("export const colore"))
    .replace("export ", "").replace("([r, g, b]: RGB): string", "([r, g, b])").replace("let n: string", "let n")
  return new Function(f + "return nomeColore")()([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const dist = (a, b) => 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2
function direzione(parola, nome, font, k) {
  const d = dati[parola].find((x) => x.nome === nome)
  const tutti = d.foto.flatMap((f) => f.colori)
  const scelti = [tutti[0]]
  while (scelti.length < 5) {
    scelti.push(tutti.reduce((m, c) => {
      const p = (v) => Math.min(...scelti.map((s) => dist(rgb(v), rgb(s))))
      return p(c) > p(m) ? c : m
    }))
  }
  const lum = (h) => { const c = rgb(h); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] }
  return {
    parola, nome, font,
    foto: d.foto.map((f, i) => ({ src: f.src, alt: f.alt, autore: autori[k * 5 + i] })),
    colori: scelti.sort((a, b) => lum(b) - lum(a)).map((hex) => ({ hex, nome: nomeColore(hex) })),
  }
}
const calma = direzione("calma", "Nebbia", "Playfair Display", 0)
const neon = direzione("energia", "Neon", "Oswald", 1)
const lunga = "quiete del mattino prima del primo treno"
if (lunga.length !== 40) throw new Error("parola lunga: " + lunga.length)

const pagina = (titolo, tavole) => `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titolo}</title>
<link rel="stylesheet" href="../base/base.css">
<style>
body{padding:32px}
h1{margin:0 0 32px;font-size:40px}
figure{margin:0 0 48px;max-width:1920px}
figcaption{margin-bottom:8px}
canvas{display:block;width:100%;height:auto}
</style>
</head>
<body>
<h1>${titolo}</h1>
<main></main>
<script type="application/json" id="geometrie">${JSON.stringify(geometrie)}</script>
<script type="application/json" id="tavole">${JSON.stringify(tavole)}</script>
<script src="disegno.js"></script>
</body>
</html>
`
const tutte = (terne) => Object.keys(geometrie.composizioni).flatMap((c) => terne.map(([chiave, d]) => ({ composizione: c, file: `${c}-${chiave}`, ...d })))
writeFileSync(new URL("tavole.html", qui), pagina("Tavole", tutte([["calma", calma], ["energia", neon]])))
writeFileSync(new URL("prove-limite.html", qui), pagina("Prove limite", tutte([["1-carattere", { ...calma, parola: "a" }], ["40-caratteri", { ...neon, parola: lunga }]])))
