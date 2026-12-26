/** Esito dell'ultima azione, mostrato nell'unica regione di stato dell'editor. */
export interface Avviso {
  testo: string
  errore?: boolean
  azione?: { nome: string; fai: () => void }
}

export type Avvisa = (testo: string, altro?: Omit<Avviso, "testo">) => void
