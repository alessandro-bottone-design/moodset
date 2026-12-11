import { createContext, useContext } from "react"
import type { Catalogo } from "@/lib/catalogo"
import type { FontTitolo } from "@/lib/font"
import type { StatoQuiz } from "@/lib/quiz"
import type { Riconoscimento } from "@/lib/ricerca"
import type { Selezione, Tavola } from "@/lib/tavola"

/** Tutto lo stato dell'app. Vive solo in memoria: niente localStorage né sessionStorage. */
export interface Stato {
  parola: string
  ric: Riconoscimento | null
  giro: number
  /** indice della direzione scelta nel giro corrente */
  scelta: number | null
  tavola: Tavola | null
  sel: Selezione
  /** moodboard completate, per lo sblocco dei font (la demo parte da 3 su 4) */
  completate: number
  scaricate: string[]
  font: FontTitolo
  quiz: StatoQuiz
}

export interface Valore {
  stato: Stato
  modifica: (f: (s: Stato) => Stato) => void
  /** il catalogo, appena è arrivato */
  cat: Catalogo | null
  caricaCat: () => Promise<Catalogo>
  /** imposta una nuova parola (azzera il resto solo se è diversa dalla precedente) */
  avvia: (parola: string, cat: Catalogo) => void
  fermo: boolean
  alternaFermo: () => void
  essenziale: boolean
  alternaEssenziale: () => void
  /** vai a una schermata mantenendo ?essenziale */
  vai: (percorso: string, stato?: unknown) => void
  /** il percorso con ?essenziale, per i reindirizzamenti */
  cerca: string
}

export const Contesto = createContext<Valore | null>(null)

export function useMoodset() {
  const v = useContext(Contesto)
  if (!v) throw new Error("useMoodset fuori da MoodsetProvider")
  return v
}
