// Tipi condivisi tra il frontend e le funzioni in api/ (solo tipi, nessun codice).

export type FontDirezione = 'Archivo' | 'Oswald' | 'Playfair Display' | 'Space Mono'

export type FotoUnsplash = {
  id: string
  /** Immagine regular (~1080 px), da usare direttamente (hotlinking obbligatorio). */
  url: string
  urlPiccola: string
  alt: string
  /** Colore medio in esadecimale, da Unsplash. */
  colore: string
  autore: string
  /** Profilo dell'autore, con utm_source=moodset&utm_medium=referral. */
  linkAutore: string
  /** Pagina della foto, con utm. */
  linkFoto: string
  /** Da passare a /api/scarica quando l'utente scarica la tavola. */
  downloadLocation: string
}

export type ColorePalette = { hex: string; nome: string }

export type DirezioneAI = {
  nome: string
  desc: string
  query: string
  /** Cinque colori. */
  palette: ColorePalette[]
  font: FontDirezione
  perche: string
  /** Cinque foto scelte. */
  foto: FotoUnsplash[]
  /** Altre foto per "Cambia una foto". */
  riserva: FotoUnsplash[]
}

export type RichiestaMoodboard = {
  parola: string
  giro?: number
  giaViste?: string[]
  affina?: string
  precedente?: DirezioneAI
}

export type RispostaMoodboard = {
  parola: string
  /** 3 direzioni, 1 se c'è `affina`. */
  direzioni: DirezioneAI[]
  fonte: 'ai'
}

export type ErroreApi = {
  errore: 'chiavi-mancanti' | 'input-non-valido' | 'errore-a-monte' | 'limite-richieste' | 'metodo-non-consentito'
  dettaglio?: string
}
