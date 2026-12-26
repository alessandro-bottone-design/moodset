import { normalizza } from "@/lib/direzioni/ricerca"
import type { Tavola } from "@/lib/tavola/tavola"
import { TOKEN } from "@/lib/token"

/* La palette fuori da Moodset: variabili CSS, SVG per Figma, campioni Adobe (.ase). */

const slug = (s: string) => normalizza(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

export const nomeFile = (t: Tavola, estensione: string) =>
  `moodboard-${slug(t.parola) || "parola"}.${estensione}`

export function cssPalette(t: Tavola): string {
  const usati = new Set<string>()
  const righe = t.colori.map((c) => {
    const base = slug(c.nome) || "colore"
    let nome = base
    for (let k = 2; usati.has(nome); k++) nome = `${base}-${k}`
    usati.add(nome)
    return `  --${nome}: ${c.hex.toUpperCase()};`
  })
  return `:root {\n${righe.join("\n")}\n}\n`
}

const ENTITA: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }
const xml = (s: string) =>
  s
    // caratteri che in XML non si possono scrivere nemmeno come entità
    .replace(/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/[&<>"']/g, (c) => ENTITA[c])

/** Cinque campioni affiancati, con codice e nome come testo modificabile. */
export function svgPalette(t: Tavola): string {
  const campioni = t.colori.map((c, i) => {
    const x = i * 200
    return [
      `  <g id="colore-${i + 1}">`,
      `    <rect x="${x}" y="0" width="200" height="200" fill="${c.hex.toUpperCase()}"/>`,
      `    <text x="${x + 16}" y="232" font-weight="700">${c.hex.toUpperCase()}</text>`,
      `    <text x="${x + 16}" y="256">${xml(c.nome)}</text>`,
      `  </g>`,
    ].join("\n")
  })
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="272" viewBox="0 0 1000 272" font-family="Archivo, Arial, sans-serif" font-size="16" fill="${TOKEN.nero}">`,
    `  <title>Palette «${xml(t.parola)}»</title>`,
    `  <rect width="1000" height="272" fill="${TOKEN.tavola}"/>`,
    ...campioni,
    `</svg>`,
    "",
  ].join("\n")
}

/**
 * Adobe Swatch Exchange, tutto big-endian: intestazione «ASEF», versione 1.0, numero di blocchi,
 * poi un blocco colore (0x0001) per campione con nome UTF-16 chiuso da zero e tre float RGB.
 */
export function asePalette(t: Tavola): Blob {
  const colori = t.colori.map((c) => ({ nome: c.nome.slice(0, 100) || c.hex, hex: c.hex }))
  // per blocco: tipo 2, lunghezza 4, lunghezza nome 2, nome con lo zero, "RGB " 4, float 12, uso 2
  const dati = new DataView(new ArrayBuffer(12 + colori.reduce((s, c) => s + 26 + (c.nome.length + 1) * 2, 0)))
  let p = 0
  const u16 = (v: number) => { dati.setUint16(p, v); p += 2 }
  const u32 = (v: number) => { dati.setUint32(p, v); p += 4 }
  const ascii = (s: string) => { for (const c of s) dati.setUint8(p++, c.charCodeAt(0)) }

  ascii("ASEF")
  u16(1)
  u16(0)
  u32(colori.length)
  for (const { nome, hex } of colori) {
    u16(0x0001)
    u32(20 + (nome.length + 1) * 2)
    u16(nome.length + 1)
    for (let k = 0; k < nome.length; k++) u16(nome.charCodeAt(k))
    u16(0)
    ascii("RGB ")
    for (const i of [1, 3, 5]) {
      dati.setFloat32(p, parseInt(hex.slice(i, i + 2), 16) / 255)
      p += 4
    }
    u16(2) // colore normale (né globale né tinta piatta)
  }
  return new Blob([dati.buffer], { type: "application/octet-stream" })
}
