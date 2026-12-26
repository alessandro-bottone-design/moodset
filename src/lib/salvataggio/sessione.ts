import type { Stato } from "@/stato/contesto"
import { ESADECIMALE, fotoUnsplashValida, oggetto } from "@/lib/direzioni/ai"
import { indice, leggiCronologia, tavolaValida } from "./condividi"
import type { DirezioneUnsplash } from "@/lib/direzioni/direzioni"
import { FONT_TITOLO } from "@/lib/tavola/font"
import { pulisciFoto } from "./foto-mie"
import type { StatoQuiz } from "@/lib/tavola/quiz"
import type { Riconoscimento } from "@/lib/direzioni/ricerca"
import type { Tavola } from "@/lib/tavola/tavola"

/** Il lavoro in corso, conservato nel browser: ricaricando si riprende da dove si era. */
export type Sessione = Pick<Stato, "parola" | "ric" | "direzioniAI" | "giro" | "scelta" | "aperta" | "tavola" | "sel" | "scaricate" | "quiz" | "giornoQuiz">

const CHIAVE = "moodset.sessione.v1"

const stringa = (v: unknown): v is string => typeof v === "string"
const elenco = <T>(v: unknown, f: (x: unknown) => x is T): v is T[] => Array.isArray(v) && v.every(f)

function direzioneScritta(v: unknown): v is [string, string, number[]] {
  return Array.isArray(v) && stringa(v[0]) && stringa(v[1]) && elenco(v[2], (n): n is number => indice(n)) && v[2].length === 5
}

/** Gli indici dei temi si controllano qui solo nella forma: il catalogo non è ancora arrivato. */
function ricValido(v: unknown): v is Riconoscimento {
  return oggetto(v) && stringa(v.n) && elenco(v.chiavi, stringa) && elenco(v.temi, (n): n is number => indice(n, 1000)) &&
    (v.principale === null || elenco(v.principale, direzioneScritta)) && typeof v.parziale === "boolean" &&
    (v.tipo === "libera" || ((v.tipo === "catalogo" || v.tipo === "principale") && v.temi.length > 0))
}

function direzioneValida(v: unknown): v is DirezioneUnsplash {
  return oggetto(v) && v.tipo === "unsplash" && stringa(v.nome) && stringa(v.desc) && stringa(v.query) &&
    stringa(v.perche) && FONT_TITOLO.some((f) => f === v.font) &&
    Array.isArray(v.colori) && v.colori.length === 5 && v.colori.every((c: unknown) =>
      oggetto(c) && stringa(c.hex) && ESADECIMALE.test(c.hex) && stringa(c.nome)) &&
    elenco(v.foto, fotoUnsplashValida) && v.foto.length === 5 && elenco(v.riserva, fotoUnsplashValida)
}

function quizValido(v: unknown): v is StatoQuiz {
  if (!oggetto(v) || !indice(v.n, 4) || !indice(v.giuste, 4)) return false
  if (v.risposta !== null && !indice(v.risposta, 10)) return false
  if (v.fase === "fine") return true
  if (v.n === 3) return false
  return v.fase === "invito" || v.fase === "domanda" || (v.fase === "risposta" && v.risposta !== null)
}

/** localStorage si può modificare a mano e può venire da versioni vecchie: si tiene solo ciò che è valido. */
function controlla(d: Record<string, unknown>): Partial<Sessione> {
  const s: Partial<Sessione> = {}
  // i progressi valgono ciascuno per sé
  if (Array.isArray(d.scaricate)) {
    s.scaricate = [...new Set(d.scaricate.filter((v): v is string => stringa(v) && /^[0-9a-z]{1,16}$/.test(v)))]
  }
  if (stringa(d.giornoQuiz) && /^\d{4}-\d\d-\d\d$/.test(d.giornoQuiz) && quizValido(d.quiz)) {
    s.giornoQuiz = d.giornoQuiz
    s.quiz = d.quiz
  }

  if (stringa(d.parola) && d.parola.length <= 40) s.parola = d.parola
  else return s
  if (ricValido(d.ric)) s.ric = d.ric
  if (elenco(d.direzioniAI, direzioneValida) && d.direzioniAI.length <= 3) s.direzioniAI = d.direzioniAI
  if (indice(d.giro, 1000)) s.giro = d.giro
  if (indice(d.scelta, 3)) s.scelta = d.scelta

  if (tavolaValida(d.tavola)) {
    s.tavola = d.tavola
    // «aperta» e la selezione hanno senso solo insieme alla loro tavola
    if (stringa(d.aperta)) s.aperta = d.aperta
    if (oggetto(d.sel) && (d.sel.tipo === "colore" || d.sel.tipo === "immagine") && indice(d.sel.i, 5)) {
      s.sel = { tipo: d.sel.tipo, i: d.sel.i }
    }
  }
  return s
}

const idFotoMie = (tavole: Tavola[]) =>
  tavole.flatMap((t) => t.immagini.flatMap((m) => (m.tipo === "mia" ? [m.id] : [])))

/** Si chiama una volta, all'avvio: per questo è anche il momento di eliminare le foto rimaste sole. */
export function leggiSessione(): Partial<Sessione> | null {
  let testo: string | null
  try {
    testo = localStorage.getItem(CHIAVE)
  } catch {
    return null
  }
  let sessione: Partial<Sessione> | null = null
  try {
    const dati: unknown = JSON.parse(testo ?? "null")
    if (oggetto(dati)) sessione = controlla(dati)
  } catch {
    // testo rovinato: si riparte da capo
  }
  void pulisciFoto(idFotoMie([...leggiCronologia(), ...(sessione?.tavola ? [sessione.tavola] : [])]))
  return sessione
}

/** Due schede scrivono la stessa chiave: i PNG contati e la sfida finita oggi non si perdono. */
function conProgressi(s: Sessione): Sessione {
  let prima: Partial<Sessione> = {}
  try {
    const dati: unknown = JSON.parse(localStorage.getItem(CHIAVE) ?? "null")
    if (oggetto(dati)) prima = controlla(dati)
  } catch {
    // niente da unire
  }
  const finita = prima.giornoQuiz === s.giornoQuiz && prima.quiz?.fase === "fine" && s.quiz.fase !== "fine"
  return {
    ...s,
    scaricate: [...new Set([...(prima.scaricate ?? []), ...s.scaricate])],
    quiz: finita ? prima.quiz! : s.quiz,
  }
}

export function salvaSessione(s: Sessione) {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(conProgressi(s)))
  } catch {
    // spazio pieno o salvataggio vietato: si continua in memoria
  }
}
