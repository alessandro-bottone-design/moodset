import { createContext, useContext } from "react"
import type { Catalogo } from "@/lib/direzioni/catalogo"
import type { DirezioneUnsplash } from "@/lib/direzioni/direzioni"
import type { StatoQuiz } from "@/lib/tavola/quiz"
import type { Riconoscimento } from "@/lib/direzioni/ricerca"
import type { Storia } from "@/lib/salvataggio/storia"
import type { Selezione, Tavola } from "@/lib/tavola/tavola"

/** Il lavoro in corso. Passato e futuro restano in memoria, il resto si salva con lib/salvataggio/sessione. */
export interface Stato extends Storia {
  parola: string
  ric: Riconoscimento | null
  direzioniAI: DirezioneUnsplash[]
  giro: number
  /** Riferimento del link o della voce di cronologia aperta in questa sessione. */
  aperta: string | null
  /** indice della direzione scelta nel giro corrente */
  scelta: number | null
  sel: Selezione
  /** Impronte dei PNG scaricati, tutte diverse: il loro numero apre le composizioni. */
  scaricate: string[]
  quiz: StatoQuiz
  /** Giorno a cui si riferisce il quiz (AAAA-MM-GG locale): il giorno dopo riparte. */
  giornoQuiz: string
}

export interface Valore {
  stato: Stato
  /** Modifica qualsiasi campo. Per la tavola usare apriTavola e cambiaTavola, che curano la storia. */
  modifica: (f: (s: Stato) => Stato) => void
  /** Mette una tavola nuova e azzera annulla/ripeti. */
  apriTavola: (t: Tavola, altro?: Partial<Stato>) => void
  /** Modifica annullabile. Modifiche consecutive con la stessa `unione` valgono un passo solo. */
  cambiaTavola: (f: (t: Tavola) => Tavola, unione?: string) => void
  annulla: () => void
  ripeti: () => void
  /** Conta il PNG se è diverso dai precedenti. */
  registraPNG: (t: Tavola) => void
  /** il catalogo, appena è arrivato */
  cat: Catalogo | null
  caricaCat: () => Promise<Catalogo>
  /** falso mentre si riprende una sessione che ha bisogno del catalogo */
  pronto: boolean
  fermo: boolean
  alternaFermo: () => void
  essenziale: boolean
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
