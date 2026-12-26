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

/** Due «rosso» nella stessa palette diventano «rosso chiaro» e «rosso scuro». I colori arrivano dal più chiaro. */
export function nomiDistinti(colori: Colore[]): Colore[] {
  const base = (c: Colore) => c.nome.replace(/ (chiaro|scuro)$/, "")
  return colori.map((c) => {
    const pari = colori.filter((x) => base(x) === base(c))
    if (pari.length < 2 || ["bianco", "nero"].includes(base(c))) return c
    const gradi = [["chiaro", "scuro"], ["chiaro", "medio", "scuro"], ["chiaro", "medio chiaro", "medio scuro", "scuro"],
      ["molto chiaro", "chiaro", "medio", "scuro", "molto scuro"]][pari.length - 2]
    return { ...c, nome: `${base(c)} ${gradi[pari.indexOf(c)]}` }
  })
}

/** Sceglie colori diffusi e ben distinti tra loro; i "fissi" (bloccati) restano. */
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
  return nomiDistinti(nuovi.sort((a, b) => lumRGB(b) - lumRGB(a)).map(colore))
}
