import { altFoto, coloriFoto, riserva, type Catalogo } from "@/lib/direzioni/catalogo"
import type { Direzione } from "@/lib/direzioni/direzioni"
import { caso, coloriInventati, seme, SOGGETTI } from "@/lib/direzioni/illustrazioni"
import { dist, hex, nomeColore, palette, rgbDaHex, type Colore } from "@/lib/direzioni/palette"
import type { Riconoscimento } from "@/lib/direzioni/ricerca"
import type { DirezioneAI, FotoUnsplash } from "@/lib/direzioni/tipi-api"
import type { FontTitolo } from "./font"
import type { IdComposizione } from "./composizioni"

export interface ColoreTavola extends Colore {
  bloccato: boolean
  giri: number
}
export type ImmagineTavola =
  | { tipo: "foto"; n: number; bloccato: boolean }
  | { tipo: "disegno"; s: number; giro: number; bloccato: boolean }
  | { tipo: "unsplash"; foto: FotoUnsplash; bloccato: boolean }
  /** Foto dell'utente: il file sta solo nel suo browser (lib/salvataggio/foto-mie.ts), qui c'è l'id. */
  | { tipo: "mia"; id: string; nome: string; colore: string; bloccato: boolean }
  /** Posto di una foto personale in una tavola condivisa: solo un campo di colore. */
  | { tipo: "vuota"; colore: string; bloccato: boolean }

export interface Tavola {
  chiave: string
  /** Chiave della direzione di partenza, se «Affina» ne ha dato una nuova. */
  origine?: string
  parola: string
  dir: string
  composizione: IdComposizione
  font: FontTitolo
  colori: ColoreTavola[]
  immagini: ImmagineTavola[]
  unsplash?: Pick<DirezioneAI, "desc" | "query" | "perche" | "riserva">
}

export interface Selezione {
  tipo: "colore" | "immagine"
  i: number
}

export function nuovaTavola(parola: string, dir: Direzione, composizione: IdComposizione = "griglia"): Tavola {
  const comuni = {
    chiave: parola + "/" + dir.nome,
    parola,
    dir: dir.nome,
    composizione,
    font: dir.tipo === "unsplash" ? dir.font : ("Archivo" as const),
    colori: dir.colori.map((c) => ({ ...c, bloccato: false, giri: 0 })),
  }
  if (dir.tipo === "unsplash") {
    const { desc, query, perche, riserva } = dir
    return {
      ...comuni,
      chiave: JSON.stringify([parola, dir.nome, dir.foto.map((f) => f.id)]),
      immagini: dir.foto.map((foto) => ({ tipo: "unsplash", foto, bloccato: false })),
      unsplash: { desc, query, perche, riserva },
    }
  }
  return {
    ...comuni,
    immagini:
      dir.tipo === "foto"
        ? dir.foto.map((n) => ({ tipo: "foto" as const, n, bloccato: false }))
        : dir.disegni.map((s, i) => ({ tipo: "disegno" as const, s, giro: i, bloccato: false })),
  }
}

export const fotoUnsplashTavola = (t: Tavola) =>
  t.immagini.flatMap((m) => (m.tipo === "unsplash" ? [m.foto] : []))

export function direzioneAttuale(t: Tavola): DirezioneAI {
  return {
    desc: t.unsplash?.desc ?? t.dir,
    query: t.unsplash?.query ?? t.parola,
    perche: t.unsplash?.perche ?? "",
    riserva: t.unsplash?.riserva ?? [],
    nome: t.dir,
    palette: t.colori.map(({ hex, nome }) => ({ hex, nome })),
    font: t.font,
    foto: fotoUnsplashTavola(t),
  }
}

/** I colori dei disegni ruotano la palette della tavola. */
export const tinte = (t: Tavola, giro: number) => t.colori.map((_, i, a) => a[(i + giro) % 5].hex)

const fotoTavola = (t: Tavola) =>
  t.immagini.flatMap((m) => (m.tipo === "foto" ? [m.n] : []))

export function nomeImmagine(cat: Catalogo | null, m: ImmagineTavola) {
  if (m.tipo === "unsplash") return m.foto.alt || "Foto di " + m.foto.autore
  if (m.tipo === "foto") return cat ? altFoto(cat, m.n) : "Foto di riserva"
  if (m.tipo === "mia") return "La tua foto, " + m.nome
  if (m.tipo === "vuota") return "Posto di una foto personale"
  return "disegno, " + SOGGETTI[m.s]
}

export const elementoDi = (t: Tavola, sel: Selezione) =>
  sel.tipo === "colore" ? t.colori[sel.i] : t.immagini[sel.i]

const cambiaVoce = <T,>(elenco: T[], i: number, nuova: T) => elenco.map((v, k) => (k === i ? nuova : v))

export function conBlocco(t: Tavola, sel: Selezione): Tavola {
  const bloccato = !elementoDi(t, sel).bloccato
  return sel.tipo === "colore"
    ? { ...t, colori: cambiaVoce(t.colori, sel.i, { ...t.colori[sel.i], bloccato }) }
    : { ...t, immagini: cambiaVoce(t.immagini, sel.i, { ...t.immagini[sel.i], bloccato }) }
}

/** Colore scelto a mano. `esadecimale` va già controllato (#RRGGBB). */
export function conColore(t: Tavola, i: number, esadecimale: string): Tavola {
  const c = { ...t.colori[i], hex: esadecimale, nome: nomeColore(rgbDaHex(esadecimale)) }
  return { ...t, colori: cambiaVoce(t.colori, i, c) }
}

export const conImmagine = (t: Tavola, i: number, m: ImmagineTavola): Tavola =>
  ({ ...t, immagini: cambiaVoce(t.immagini, i, m) })

/** Ciò che si vede nel PNG, in una stringa: due tavole uguali hanno la stessa impronta. */
export const impronta = (t: Tavola) =>
  seme(JSON.stringify([
    t.parola, t.dir, t.composizione, t.font, t.colori.map((c) => c.hex),
    t.immagini.map((m) => m.tipo === "unsplash" ? m.foto.id : m.tipo === "foto" ? m.n : m.tipo === "mia" ? m.id : m.tipo === "disegno" ? [m.s, m.giro] : m.colore),
  ])).toString(36)

/** I colori non bloccati seguono le nuove foto. */
function ricalcolaColori(cat: Catalogo, t: Tavola): Tavola {
  const fissi = t.colori.filter((c) => c.bloccato).map((c) => c.hex)
  const nuovi = palette(cat, fotoTavola(t), fissi)
  return { ...t, colori: t.colori.map((c) => (c.bloccato ? c : { ...c, ...(nuovi.shift() as Colore) })) }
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

function altroColore(cat: Catalogo | null, ric: Riconoscimento | null, t: Tavola, giri: number) {
  const usati = t.colori.map((c) => rgbDaHex(c.hex))
  let candidati: number[][]
  if (t.unsplash) {
    candidati = [...fotoUnsplashTavola(t), ...t.unsplash.riserva].map((f) => rgbDaHex(f.colore))
  } else if (cat && ric && ric.tipo !== "libera") {
    candidati = coloriFoto(cat, fotoTavola(t)).concat(coloriFoto(cat, riserva(cat, ric.temi)))
  } else {
    candidati = [1, 2, 3].flatMap((k) => coloriInventati(caso(seme(t.parola + "+" + k))).map((c) => rgbDaHex(c.hex)))
  }
  const nuovi = candidati.filter((c) => usati.every((u) => dist(c, u) > 2500))
  if (!nuovi.length) return null
  return nuovi[giri % nuovi.length]
}

/** Cambia il pezzo selezionato. Restituisce la nuova tavola e il messaggio di esito. */
export function cambiaPezzo(
  cat: Catalogo | null,
  ric: Riconoscimento | null,
  t: Tavola,
  sel: Selezione,
): { tavola: Tavola; esito: string } {
  const el = elementoDi(t, sel)
  if (el.bloccato) return { tavola: t, esito: "È bloccato: sbloccalo per cambiarlo." }
  if (sel.tipo === "colore") {
    const c = (el as ColoreTavola)
    const nuovo = altroColore(cat, ric, t, c.giri)
    if (!nuovo) return { tavola: t, esito: "Non ho altri colori abbastanza diversi." }
    const fatto = { ...c, hex: hex(nuovo), nome: nomeColore(nuovo), giri: c.giri + 1 }
    return {
      tavola: { ...t, colori: t.colori.map((x, i) => (i === sel.i ? fatto : x)) },
      esito: `Nuovo colore: ${fatto.hex} ${fatto.nome}.`,
    }
  }
  const m = el as ImmagineTavola
  if (t.unsplash && m.tipo !== "foto" && m.tipo !== "disegno") {
    const usate = new Set(fotoUnsplashTavola(t).map((f) => f.id))
    const foto = t.unsplash.riserva.find((f) => !usate.has(f.id))
    if (!foto) return { tavola: t, esito: "Non ci sono altre foto di riserva. Puoi affinare la moodboard." }
    return {
      tavola: {
        ...t,
        immagini: cambiaVoce<ImmagineTavola>(t.immagini, sel.i, { tipo: "unsplash", foto, bloccato: false }),
        // la foto tolta torna in fondo alla riserva: cambiando ancora non si resta senza
        unsplash: { ...t.unsplash, riserva: [...t.unsplash.riserva.filter((f) => f.id !== foto.id), ...(m.tipo === "unsplash" ? [m.foto] : [])] },
      },
      esito: `Nuova foto: ${foto.alt || foto.autore}.`,
    }
  }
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
  if (ric?.tipo === "libera" && (m.tipo === "mia" || m.tipo === "vuota")) {
    const usati = new Set(t.immagini.flatMap((x) => (x.tipo === "disegno" ? [x.s] : [])))
    const s = SOGGETTI.findIndex((_, k) => !usati.has(k))
    const nuovo: ImmagineTavola = { tipo: "disegno", s, giro: sel.i, bloccato: false }
    return { tavola: conImmagine(t, sel.i, nuovo), esito: `Nuova immagine: ${nomeImmagine(cat, nuovo)}.` }
  }
  if (!cat || !ric || m.tipo === "unsplash") return { tavola: t, esito: "Foto di riserva non disponibili." }
  const n = altraFoto(cat, ric, t, m.tipo === "foto" ? m.n : -1)
  const cambiata: Tavola = {
    ...t,
    immagini: cambiaVoce<ImmagineTavola>(t.immagini, sel.i, { tipo: "foto", n, bloccato: false }),
  }
  return {
    tavola: ricalcolaColori(cat, cambiata),
    esito: `Nuova foto: ${altFoto(cat, n)}. Colori non bloccati aggiornati.`,
  }
}

/** Cambia insieme tutte le foto e i colori non bloccati. Le foto personali restano. */
export function rimescola(cat: Catalogo | null, ric: Riconoscimento | null, t: Tavola): { tavola: Tavola; esito: string } {
  let nuova = t
  t.immagini.forEach((m, i) => {
    if (!m.bloccato && m.tipo !== "mia") nuova = cambiaPezzo(cat, ric, nuova, { tipo: "immagine", i }).tavola
  })
  nuova.colori.forEach((c, i) => {
    if (!c.bloccato) nuova = cambiaPezzo(cat, ric, nuova, { tipo: "colore", i }).tavola
  })
  if (impronta(nuova) !== impronta(t)) return { tavola: nuova, esito: "Ho rimescolato i pezzi non bloccati." }
  const liberi = t.colori.some((c) => !c.bloccato) || t.immagini.some((m) => !m.bloccato && m.tipo !== "mia")
  return { tavola: t, esito: liberi ? "Non ho alternative: la moodboard resta com'è." : "Non c'è niente da rimescolare: sblocca almeno un pezzo." }
}

/** Dopo «Affina»: la nuova proposta, tenendo composizione, pezzi bloccati e foto personali. */
export function conAffinata(t: Tavola, dir: Direzione): Tavola {
  const nuova = nuovaTavola(t.parola, dir, t.composizione)
  const resta = (i: number) => t.immagini[i].bloccato || t.immagini[i].tipo === "mia"
  // una foto tenuta può tornare anche tra le nuove: al suo doppione va un'altra di quelle avanzate
  const usate = new Set(fotoUnsplashTavola({ ...t, immagini: t.immagini.filter((_, i) => resta(i)) }).map((f) => f.id))
  // di riserva: le nuove rimaste fuori per un posto tenuto, poi la riserva
  const avanzate = [
    ...nuova.immagini.flatMap((m, i) => (resta(i) && m.tipo === "unsplash" ? [m.foto] : [])),
    ...(nuova.unsplash?.riserva ?? []),
  ]
  const immagini = nuova.immagini.map((m, i): ImmagineTavola => {
    if (resta(i)) return t.immagini[i]
    if (m.tipo !== "unsplash" || !usate.has(m.foto.id)) return m
    const altra = avanzate.find((f) => !usate.has(f.id))
    if (!altra) return m
    usate.add(altra.id)
    return { ...m, foto: altra }
  })
  const messe = new Set(fotoUnsplashTavola({ ...nuova, immagini }).map((f) => f.id))
  return {
    ...nuova,
    origine: t.origine ?? t.chiave,
    colori: nuova.colori.map((c, i) => (t.colori[i].bloccato ? t.colori[i] : c)),
    immagini,
    ...(nuova.unsplash && { unsplash: { ...nuova.unsplash, riserva: nuova.unsplash.riserva.filter((f) => !messe.has(f.id)) } }),
  }
}
