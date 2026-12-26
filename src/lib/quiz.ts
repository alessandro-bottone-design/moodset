import { SERIE_QUIZ, type DomandaQuiz } from "@/data/quiz"

export type FaseQuiz = "invito" | "domanda" | "risposta" | "fine"

export interface StatoQuiz {
  fase: FaseQuiz
  /** domanda corrente, da 0 a 2 */
  n: number
  giuste: number
  /** risposta data alla domanda corrente, se già confermata */
  risposta: number | null
}

export const QUIZ_INIZIALE: StatoQuiz = { fase: "invito", n: 0, giuste: 0, risposta: null }
export const DOMANDE_PER_SERIE = 3

/** AAAA-MM-GG nell'ora locale. */
export const giornoLocale = (d = new Date()) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-")

/** La serie cambia ogni giorno, in base alla data locale. */
export const serieDelGiorno = (data: Date) =>
  Math.floor(Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()) / 864e5) % SERIE_QUIZ.length

export const domandeDiOggi = (data = new Date()): DomandaQuiz[] => SERIE_QUIZ[serieDelGiorno(data)]

export const inizia = (q: StatoQuiz): StatoQuiz =>
  q.fase === "invito" ? { ...q, fase: "domanda", risposta: null } : q

export const conferma = (q: StatoQuiz, domande: DomandaQuiz[], scelta: number): StatoQuiz => ({
  ...q,
  fase: "risposta",
  risposta: scelta,
  giuste: q.giuste + (scelta === domande[q.n].giusta ? 1 : 0),
})

export const avanti = (q: StatoQuiz): StatoQuiz => {
  const n = q.n + 1
  return { ...q, n, risposta: null, fase: n === DOMANDE_PER_SERIE ? "fine" : "domanda" }
}

/** Chiudere la finestra dopo una risposta passa alla domanda successiva; altrimenti si riprende da dove si era. */
export const chiudi = (q: StatoQuiz): StatoQuiz => {
  if (q.fase === "risposta") {
    const a = avanti(q)
    return a.fase === "fine" ? a : { ...a, fase: "invito" }
  }
  return q.fase === "fine" ? q : { ...q, fase: "invito", risposta: null }
}
