import dati from "@/data/composizioni.json"
import type { FontTitolo } from "./font"

/* Le quattro impaginazioni della tavola, su base 1920×1080.
   Unica fonte per lo schermo (clip-path) e per il PNG (maschera sul canvas). */

export type IdComposizione = "griglia" | "diagonale" | "cuneo" | "fascia"
/** [x, y, larghezza, altezza] */
export type Riquadro = [number, number, number, number]
export type Forma =
  | { tipo: "poligono"; punti: [number, number][]; riquadro: Riquadro }
  | { tipo: "cerchio"; cx: number; cy: number; r: number; riquadro: Riquadro }
type Allinea = "left" | "right" | "center"

export interface Composizione {
  foto: Forma[]
  colori: { forma: Forma; testo: { x: number; y: number; w: number; allinea: Allinea } }[]
  titolo: {
    x: number; y: number; w: number; h: number
    corpoMax: number; corpoMin: number; righe: number
    ancora: "alto" | "centro"
    /** "pieno": una riga da bordo a bordo finché si può, altrimenti due righe bilanciate */
    allinea: "left" | "pieno"
  }
  crediti: { x: number; y: number; w: number; passo: number; corpo: number; allinea: Allinea }
  firma: { x: number; y: number; corpo: number; allinea: Allinea }
}

interface Geometrie {
  base: [number, number]
  font: Record<FontTitolo, { maiuscolo: boolean; interlinea: number }>
  etichetta: { codice: number; nome: number; interlinea: number }
  composizioni: Record<IdComposizione, Composizione>
}

export const GEOMETRIE = dati as unknown as Geometrie
export const COMPOSIZIONI = GEOMETRIE.composizioni
/** In ordine di sblocco: la prima è libera, ogni PNG nuovo apre la successiva. */
export const ORDINE_COMPOSIZIONI: IdComposizione[] = ["griglia", "diagonale", "cuneo", "fascia"]
export const NOMI_COMPOSIZIONI: Record<IdComposizione, string> = {
  griglia: "Griglia", diagonale: "Diagonale", cuneo: "Cuneo", fascia: "Fascia",
}

export const composizioneValida = (v: unknown): v is IdComposizione =>
  ORDINE_COMPOSIZIONI.some((id) => id === v)

/** Quanti PNG servono per aprire una composizione. */
export const pngPerAprire = (id: IdComposizione) => ORDINE_COMPOSIZIONI.indexOf(id)
export const aperta = (id: IdComposizione, scaricati: number) => scaricati >= pngPerAprire(id)
