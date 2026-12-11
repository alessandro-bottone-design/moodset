import { TOKEN } from "./token"
import { coloriFoto, type Catalogo } from "./catalogo"

export interface Colore {
  hex: string
  nome: string
}

/** [r, g, b] oppure [r, g, b, percentuale] */
export type RGB = number[]

export const lumRGB = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
export const dist = (a: RGB, b: RGB) =>
  2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2
export const croma = (c: RGB) => Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2])
export const hex = (c: RGB) =>
  "#" +
  [0, 1, 2]
    .map((i) => Math.round(c[i]).toString(16).padStart(2, "0"))
    .join("")
export const rgbDaHex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

export function nomeColore([r, g, b]: RGB): string {
  const R = r / 255, G = g / 255, B = b / 255
  const max = Math.max(R, G, B), min = Math.min(R, G, B), d = max - min, l = (max + min) / 2
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0
  const h = !d ? 0 : ((max === R ? (G - B) / d : max === G ? (B - R) / d + 2 : (R - G) / d + 4) * 60 + 360) % 360
  if (l < 0.1) return "nero"
  if (l > 0.92 && s < 0.6) return "bianco"
  if (s < 0.12 || d < 0.07) return l > 0.72 ? "grigio chiaro" : l > 0.38 ? "grigio" : "grigio scuro"
  let n: string
  if (h < 15 || h >= 345) n = l < 0.33 ? "bordeaux" : l > 0.68 ? "rosa" : "rosso"
  else if (h < 45) n = l < 0.4 ? "marrone" : s < 0.45 ? (l > 0.62 ? "beige" : "tortora") : l > 0.72 ? "pesca" : "arancio"
  else if (h < 65) n = l < 0.38 ? "oliva" : s < 0.4 ? (l > 0.6 ? "sabbia" : "cachi") : "giallo"
  else if (h < 90) n = l < 0.42 ? "oliva" : "verde lime"
  else if (h < 160) n = "verde"
  else if (h < 200) n = "verde acqua"
  else if (h < 250) n = l > 0.65 ? "azzurro" : "blu"
  else if (h < 290) n = "viola"
  else n = l < 0.35 ? "prugna" : "rosa"
  if (["verde", "blu", "viola", "verde acqua"].includes(n)) n += l > 0.65 ? " chiaro" : l < 0.26 ? " scuro" : ""
  return n
}

export const colore = (c: RGB): Colore => ({ hex: hex(c), nome: nomeColore(c) })

/* Anteprima di interfaccia: contrasto calcolato come in WCAG. */
const luminanza = (h: string) =>
  rgbDaHex(h)
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
const rapporto = (a: string, b: string) => {
  const [x, y] = [luminanza(a), luminanza(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
// Prima la palette, poi i colori dell'interfaccia; nero e carta dei token sono il ripiego.
function leggibile(fondo: string, palette: string[]): string {
  for (const gruppo of [palette, [TOKEN.nero, TOKEN.carta]]) {
    const migliore = [...gruppo].sort((a, b) => rapporto(b, fondo) - rapporto(a, fondo))[0]
    if (rapporto(migliore, fondo) >= 4.5) return migliore
  }
  // Su fondi di tono medio nero e carta dei token possono scendere a 3,7:1: nero e bianco puri garantiscono sempre almeno 4,58:1.
  const nero = "#000000" // slop-ok: ripiego di contrasto sui colori generati (dati, non interfaccia)
  const bianco = "#FFFFFF" // slop-ok: ripiego di contrasto sui colori generati (dati, non interfaccia)
  return rapporto(nero, fondo) >= rapporto(bianco, fondo) ? nero : bianco
}

export interface ColoriAnteprima {
  fondo: string
  testo: string
  pulsante: string
  scritta: string
}

export function coloriAnteprima(palette: string[]): ColoriAnteprima {
  const ordine = [...palette].sort((a, b) => luminanza(a) - luminanza(b))
  const cromaHex = (h: string) => croma(rgbDaHex(h))
  // fondo scuro solo se la palette è davvero scura (la maggioranza dei colori sotto circa #4A4A4A)
  const fondo = luminanza(ordine[Math.floor(ordine.length / 2)]) < 0.07 ? ordine[0] : ordine[ordine.length - 1]
  const testo = leggibile(fondo, palette)
  // il pulsante è il colore più vivace che si stacca dal fondo di almeno 3:1
  const pulsante =
    palette.filter((c) => c !== fondo && rapporto(c, fondo) >= 3).sort((a, b) => cromaHex(b) - cromaHex(a))[0] ||
    testo
  return { fondo, testo, pulsante, scritta: leggibile(pulsante, palette) }
}

/** Sceglie colori diffusi e ben distinti tra loro; i "fissi" (approvati) restano. */
export function palette(cat: Catalogo, foto: number[], fissi: string[] = [], quanti = 5): Colore[] {
  const candidati = coloriFoto(cat, foto)
  const scelti: RGB[] = fissi.map(rgbDaHex)
  const nuovi: RGB[] = []
  while (scelti.length < quanti) {
    let meglio: RGB = candidati[0]
    let punti = -1
    for (const c of candidati) {
      const p = scelti.length ? Math.min(...scelti.map((s) => dist(c, s))) * Math.sqrt(c[3] + 1) : c[3]
      if (p > punti) {
        punti = p
        meglio = c
      }
    }
    // foto quasi monocrome: schiarisce o scurisce un colore già preso
    if (punti === 0) {
      const k = scelti.length % 2 ? 28 : -28
      meglio = meglio.slice(0, 3).map((v) => Math.max(0, Math.min(255, v + k * (1 + nuovi.length / 3))))
    }
    scelti.push(meglio)
    nuovi.push(meglio)
  }
  return nuovi.sort((a, b) => lumRGB(b) - lumRGB(a)).map(colore)
}
