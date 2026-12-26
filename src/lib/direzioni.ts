import { riserva, type Catalogo } from "./catalogo"
import { composizioni } from "./illustrazioni"
import { croma, lumRGB, palette, rgbDaHex, type Colore } from "./palette"
import type { Riconoscimento } from "./ricerca"
import type { DirezioneAI } from "./tipi-api"

export type DirezioneUnsplash = Omit<DirezioneAI, "palette"> & { tipo: "unsplash"; colori: Colore[] }

export type Direzione =
  | { tipo: "foto"; nome: string; desc: string; foto: number[]; colori: Colore[] }
  | { tipo: "disegni"; nome: string; desc: string; disegni: number[]; colori: Colore[] }
  | DirezioneUnsplash

export function direzioneUnsplash({ palette, ...dir }: DirezioneAI): DirezioneUnsplash {
  // iniziale minuscola come i nomi del catalogo: nella tavola si mescolano
  const colori = palette.map((c) => ({ ...c, nome: c.nome.charAt(0).toLowerCase() + c.nome.slice(1) }))
  return { ...dir, tipo: "unsplash", colori }
}

/** Quanti giri di "Altre 3" prima di tornare al primo. */
export const GIRI = 5

const media = (cat: Catalogo, n: number, f: (c: number[]) => number) => {
  const colori = cat.foto[n][2]
  return colori.reduce((s, c) => s + f(c) * c[3], 0) / colori.reduce((s, c) => s + c[3], 0)
}
const luce = (cat: Catalogo, n: number) => media(cat, n, lumRGB)
const vivacita = (cat: Catalogo, n: number) => media(cat, n, croma)

/** Chiara, Scura, Vivace: tre modi di ordinare le foto dei temi riconosciuti. */
function perColore(cat: Catalogo, temi: number[], giro: number): Direzione[] {
  const pool = riserva(cat, temi)
  const usate = new Set<number>()
  const massimo = Math.ceil(5 / temi.length) + 1
  const modi: [string, string, (n: number) => number, (c: number[]) => number][] = [
    ["Chiara", "Le foto più luminose", (n) => luce(cat, n), lumRGB],
    ["Scura", "Le foto più scure", (n) => -luce(cat, n), (c) => -lumRGB(c)],
    ["Vivace", "I colori più intensi", (n) => vivacita(cat, n), croma],
  ]
  return modi.map(([nome, frase, voto, ordineColori]) => {
    const ordine = [...pool].sort((a, b) => voto(b) - voto(a) || a - b)
    const da = (giro * 5) % Math.max(1, ordine.length)
    const fila = [...ordine.slice(da), ...ordine.slice(0, da)]
    const foto: number[] = []
    const perTema: Record<number, number> = {}
    for (const n of fila) {
      const t = cat.foto[n][0]
      if (foto.length < 5 && !usate.has(n) && (perTema[t] || 0) < massimo) {
        foto.push(n)
        usate.add(n)
        perTema[t] = (perTema[t] || 0) + 1
      }
    }
    for (const n of fila) if (foto.length < 5 && !foto.includes(n)) foto.push(n)
    const colori = palette(cat, foto)
    // nella frase prima i colori che spiegano il nome della direzione
    const nomi = [
      ...new Set(
        [...colori]
          .sort((a, b) => ordineColori(rgbDaHex(b.hex)) - ordineColori(rgbDaHex(a.hex)))
          .map((c) => c.nome),
      ),
    ].slice(0, 3)
    return {
      tipo: "foto" as const,
      nome: giro ? `${nome} ${giro + 1}` : nome,
      desc: `${frase}: ${nomi.join(", ")}.`,
      foto,
      colori,
    }
  })
}

/** Le tre direzioni di un giro. Il risultato dipende solo dagli argomenti. */
export function direzioni(cat: Catalogo, ric: Riconoscimento, giro: number): Direzione[] {
  if (ric.tipo === "libera")
    return composizioni(ric.n, giro).map((c) => ({ tipo: "disegni" as const, ...c }))
  if (ric.tipo === "principale" && giro === 0 && ric.principale)
    return ric.principale.map(([nome, desc, foto]) => ({
      tipo: "foto" as const,
      nome,
      desc,
      foto,
      colori: palette(cat, foto),
    }))
  return perColore(cat, ric.temi, ric.tipo === "principale" ? giro - 1 : giro)
}
