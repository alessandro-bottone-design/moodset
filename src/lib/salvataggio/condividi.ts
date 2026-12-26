import { ESADECIMALE, fotoUnsplashValida, oggetto } from "@/lib/direzioni/ai"
import type { Catalogo } from "@/lib/direzioni/catalogo"
import { composizioneValida } from "@/lib/tavola/composizioni"
import { FONT_TITOLO } from "@/lib/tavola/font"
import { SOGGETTI } from "@/lib/direzioni/illustrazioni"
import type { ImmagineTavola, Tavola } from "@/lib/tavola/tavola"

const CHIAVE = "moodset.cronologia.v2"
const VERSIONE = 2
const MASSIMO = 10
const LUNGHEZZA_LINK = 32_000

export const indice = (v: unknown, massimo = Number.MAX_SAFE_INTEGER): v is number =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v < massimo

const testo = (v: unknown, massimo = 2000): v is string => typeof v === "string" && v.length <= massimo
const esadecimale = (v: unknown): v is string => typeof v === "string" && ESADECIMALE.test(v)

function immagineValida(m: unknown): m is ImmagineTavola {
  if (!oggetto(m) || typeof m.bloccato !== "boolean") return false
  switch (m.tipo) {
    case "foto":
      return indice(m.n)
    case "disegno":
      return indice(m.s, SOGGETTI.length) && indice(m.giro, 5)
    case "unsplash":
      return fotoUnsplashValida(m.foto)
    case "mia":
      return typeof m.id === "string" && /^[\w-]{1,100}$/.test(m.id) && testo(m.nome) && esadecimale(m.colore)
    case "vuota":
      return esadecimale(m.colore)
    default:
      return false
  }
}

/** Controllo di una tavola letta da fuori (localStorage, link): non ci si fida di nessun campo. */
export function tavolaValida(t: unknown): t is Tavola {
  if (!oggetto(t) || !testo(t.chiave, LUNGHEZZA_LINK) || !testo(t.parola, 40) || !t.parola.trim() ||
    !testo(t.dir) || (t.origine !== undefined && !testo(t.origine, LUNGHEZZA_LINK)) || !composizioneValida(t.composizione) || !FONT_TITOLO.some((f) => f === t.font) ||
    !Array.isArray(t.immagini) || t.immagini.length !== 5 || !t.immagini.every(immagineValida) ||
    !Array.isArray(t.colori) || t.colori.length !== 5 ||
    !t.colori.every((c: unknown) => oggetto(c) && esadecimale(c.hex) && testo(c.nome, 100) &&
      typeof c.bloccato === "boolean" && indice(c.giri))) return false
  const u = t.unsplash
  return u === undefined || (oggetto(u) && testo(u.desc) && testo(u.query) && testo(u.perche) &&
    Array.isArray(u.riserva) && u.riserva.every(fotoUnsplashValida))
}

/** Le foto del catalogo citate dalla tavola esistono davvero. */
export const tavolaNelCatalogo = (cat: Catalogo, t: Tavola) =>
  t.immagini.every((m) => m.tipo !== "foto" || m.n < cat.ids.length)

export const haFotoMie = (t: Tavola) => t.immagini.some((m) => m.tipo === "mia")

/** Le ultime tavole salvate in questo browser, la più recente per prima. */
export function leggiCronologia(): Tavola[] {
  try {
    const dati: unknown = JSON.parse(localStorage.getItem(CHIAVE) ?? "[]")
    return Array.isArray(dati) ? dati.filter(tavolaValida).slice(0, MASSIMO) : []
  } catch {
    return []
  }
}

/** Lancia un errore se il browser non lascia salvare (spazio esaurito o salvataggio vietato). */
export function salvaTavola(tavola: Tavola) {
  const altre = leggiCronologia().filter((t) => t.chiave !== tavola.chiave)
  localStorage.setItem(CHIAVE, JSON.stringify([tavola, ...altre].slice(0, MASSIMO)))
}

/** La tavola come viaggia in un link: senza riserva e senza traccia delle foto personali. */
function daCondividere(t: Tavola): Tavola {
  return {
    ...t,
    // serve solo qui, a «Crea moodboard»: nel link allunga e basta
    origine: undefined,
    // chiave diversa: salvando la copia aperta dal proprio link non si sovrascrive quella con le foto
    chiave: haFotoMie(t) ? t.chiave + "/link" : t.chiave,
    immagini: t.immagini.map((m) => (m.tipo === "mia" ? { tipo: "vuota", colore: m.colore, bloccato: m.bloccato } : m)),
    ...(t.unsplash && { unsplash: { ...t.unsplash, riserva: [] } }),
  }
}

export function linkTavola(tavola: Tavola, essenziale: boolean) {
  const dati = new TextEncoder().encode(JSON.stringify({ versione: VERSIONE, tavola: daCondividere(tavola) }))
  const codice = btoa(String.fromCharCode(...dati)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
  const url = new URL("/moodboard", window.location.origin)
  if (essenziale) url.searchParams.set("essenziale", "")
  url.searchParams.set("m", codice)
  return url.href
}

export function leggiLinkTavola(codice: string): Tavola | null {
  if (codice.length > LUNGHEZZA_LINK || !/^[\w-]+$/.test(codice)) return null
  try {
    const binario = atob(codice.replace(/-/g, "+").replace(/_/g, "/"))
    const json = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binario, (c) => c.charCodeAt(0)))
    const dati: unknown = JSON.parse(json)
    if (!oggetto(dati) || dati.versione !== VERSIONE || !tavolaValida(dati.tavola)) return null
    // un link non può indicare una foto personale: sarebbe stato scritto a mano
    return haFotoMie(dati.tavola) ? null : dati.tavola
  } catch {
    return null
  }
}
