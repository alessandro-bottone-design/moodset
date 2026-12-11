import { altFoto, coloriFoto, riserva, type Catalogo } from "./catalogo"
import type { Direzione } from "./direzioni"
import { caso, coloriInventati, seme, SOGGETTI } from "./illustrazioni"
import { dist, hex, nomeColore, palette, rgbDaHex, type Colore } from "./palette"
import type { Riconoscimento } from "./ricerca"

/* Coordinate su base 1920×1080, usate da anteprima e PNG. */
export const IMG: [number, number, number, number][] = [
  [60, 180, 760, 600], [840, 180, 500, 290], [1360, 180, 500, 290],
  [840, 490, 500, 290], [1360, 490, 500, 290],
]
/** Ogni colore: campione alto `ALTEZZA_CAMPIONE`, poi codice e nome nello spazio che resta. */
export const ALTEZZA_CAMPIONE = 170
export const COL: [number, number, number, number][] = [0, 1, 2, 3, 4].map((i) => [60 + i * 364, 800, 344, 250])

export interface ColoreTavola extends Colore {
  ok: boolean
  giri: number
}
export type ImmagineTavola =
  | { tipo: "foto"; n: number; ok: boolean }
  | { tipo: "disegno"; s: number; giro: number; ok: boolean }

export interface Tavola {
  chiave: string
  parola: string
  dir: string
  colori: ColoreTavola[]
  immagini: ImmagineTavola[]
}

export interface Selezione {
  tipo: "colore" | "immagine"
  i: number
}

export function nuovaTavola(parola: string, dir: Direzione): Tavola {
  return {
    chiave: parola + "/" + dir.nome,
    parola,
    dir: dir.nome,
    colori: dir.colori.map((c) => ({ ...c, ok: false, giri: 0 })),
    immagini:
      dir.tipo === "foto"
        ? dir.foto.map((n) => ({ tipo: "foto" as const, n, ok: false }))
        : dir.disegni.map((s, i) => ({ tipo: "disegno" as const, s, giro: i, ok: false })),
  }
}

/** I colori dei disegni ruotano la palette della tavola. */
export const tinte = (t: Tavola, giro: number) => t.colori.map((_, i, a) => a[(i + giro) % 5].hex)

export const fotoTavola = (t: Tavola) =>
  t.immagini.flatMap((m) => (m.tipo === "foto" ? [m.n] : []))

export const nomeImmagine = (cat: Catalogo, m: ImmagineTavola) =>
  m.tipo === "foto" ? altFoto(cat, m.n) : "disegno, " + SOGGETTI[m.s]

export const elementoDi = (t: Tavola, sel: Selezione) =>
  sel.tipo === "colore" ? t.colori[sel.i] : t.immagini[sel.i]

export const quantiApprovati = (t: Tavola) =>
  [...t.colori, ...t.immagini].filter((e) => e.ok).length

export function conApprovazione(t: Tavola, sel: Selezione): Tavola {
  const ok = !elementoDi(t, sel).ok
  return sel.tipo === "colore"
    ? { ...t, colori: t.colori.map((c, i) => (i === sel.i ? { ...c, ok } : c)) }
    : { ...t, immagini: t.immagini.map((m, i) => (i === sel.i ? { ...m, ok } : m)) }
}

/** I colori non approvati seguono le nuove foto. */
function ricalcolaColori(cat: Catalogo, t: Tavola): Tavola {
  const fissi = t.colori.filter((c) => c.ok).map((c) => c.hex)
  const nuovi = palette(cat, fotoTavola(t), fissi)
  return { ...t, colori: t.colori.map((c) => (c.ok ? c : { ...c, ...(nuovi.shift() as Colore) })) }
}

function altraFoto(cat: Catalogo, ric: Riconoscimento, t: Tavola, n: number): number {
  const pool = riserva(cat, ric.temi)
  const usate = new Set(fotoTavola(t))
  const da = pool.indexOf(n)
  for (let k = 1; k <= pool.length; k++) {
    // passo largo: propone foto diverse tra loro, non quelle accanto
    const p = pool[(da + k * 7 + pool.length * 7) % pool.length]
    if (!usate.has(p)) return p
  }
  return pool.find((p) => !usate.has(p)) ?? n
}

function altroColore(cat: Catalogo, ric: Riconoscimento, t: Tavola, parola: string, giri: number) {
  const usati = t.colori.map((c) => rgbDaHex(c.hex))
  const candidati: number[][] =
    ric.tipo === "libera"
      ? [1, 2, 3].flatMap((k) => coloriInventati(caso(seme(parola + "+" + k))).map((c) => rgbDaHex(c.hex)))
      : coloriFoto(cat, fotoTavola(t)).concat(coloriFoto(cat, riserva(cat, ric.temi)))
  const nuovi = candidati.filter((c) => usati.every((u) => dist(c, u) > 2500))
  if (!nuovi.length) return null
  return nuovi[giri % nuovi.length]
}

/** Cambia il pezzo selezionato. Restituisce la nuova tavola e il messaggio di esito. */
export function cambiaPezzo(
  cat: Catalogo,
  ric: Riconoscimento,
  t: Tavola,
  sel: Selezione,
): { tavola: Tavola; esito: string } {
  const el = elementoDi(t, sel)
  if (el.ok) return { tavola: t, esito: "È approvato: togli l'approvazione per cambiarlo." }
  if (sel.tipo === "colore") {
    const c = (el as ColoreTavola)
    const nuovo = altroColore(cat, ric, t, t.parola, c.giri)
    if (!nuovo) return { tavola: t, esito: "Non ho altri colori abbastanza diversi." }
    const fatto = { ...c, hex: hex(nuovo), nome: nomeColore(nuovo), giri: c.giri + 1 }
    return {
      tavola: { ...t, colori: t.colori.map((x, i) => (i === sel.i ? fatto : x)) },
      esito: `Nuovo colore: ${fatto.hex} ${fatto.nome}.`,
    }
  }
  const m = el as ImmagineTavola
  if (m.tipo === "disegno") {
    const usati = new Set(t.immagini.flatMap((x) => (x.tipo === "disegno" ? [x.s] : [])))
    let s = m.s
    do s = (s + 1) % 8
    while (usati.has(s))
    const nuovo: ImmagineTavola = { ...m, s, giro: (m.giro + 1) % 5 }
    return {
      tavola: { ...t, immagini: t.immagini.map((x, i) => (i === sel.i ? nuovo : x)) },
      esito: `Nuova immagine: ${nomeImmagine(cat, nuovo)}.`,
    }
  }
  const n = altraFoto(cat, ric, t, m.n)
  const cambiata: Tavola = {
    ...t,
    immagini: t.immagini.map((x, i) => (i === sel.i ? { ...m, n } : x)),
  }
  return {
    tavola: ricalcolaColori(cat, cambiata),
    esito: `Nuova foto: ${altFoto(cat, n)}. Colori non approvati aggiornati.`,
  }
}
