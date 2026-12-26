import type { Tavola } from "@/lib/tavola/tavola"

/** Annulla e ripeti: le versioni precedenti e successive della tavola. */
export interface Storia {
  tavola: Tavola | null
  passato: Tavola[]
  futuro: Tavola[]
  /** Chiave dell'ultima modifica: modifiche consecutive con la stessa chiave sono un passo solo. */
  unione: string | null
}

const MASSIMO_PASSI = 50
export const STORIA_VUOTA: Storia = { tavola: null, passato: [], futuro: [], unione: null }

export function avanza<S extends Storia>(s: S, tavola: Tavola, unione: string | null = null): S {
  if (!s.tavola || tavola === s.tavola) return s
  const stessa = unione !== null && unione === s.unione
  return {
    ...s, tavola, futuro: [], unione,
    passato: stessa ? s.passato : [...s.passato, s.tavola].slice(-MASSIMO_PASSI),
  }
}

export function indietro<S extends Storia>(s: S): S {
  const prima = s.passato.at(-1)
  if (!prima || !s.tavola) return s
  return { ...s, tavola: prima, passato: s.passato.slice(0, -1), futuro: [s.tavola, ...s.futuro], unione: null }
}

export function avanti<S extends Storia>(s: S): S {
  const [dopo, ...resto] = s.futuro
  if (!dopo || !s.tavola) return s
  return { ...s, tavola: dopo, passato: [...s.passato, s.tavola], futuro: resto, unione: null }
}
