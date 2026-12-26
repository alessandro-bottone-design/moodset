// Catalogo delle foto: indice caricato solo quando serve, così il bundle iniziale resta piccolo.

/** [r, g, b, percentuale] */
export type ColoreFoto = [number, number, number, number]
/** [indice del tema, testo alternativo, colori dominanti] */
export type FotoCatalogo = [number, string, ColoreFoto[]]
/** [nome, descrizione, 5 indici di foto] */
export type DirezioneScritta = [string, string, number[]]

interface CatalogoGrezzo {
  temi: string[]
  parole: Record<string, number[]>
  principali: Record<string, DirezioneScritta[]>
  foto: FotoCatalogo[]
  ids: string[]
}

export interface Catalogo extends CatalogoGrezzo {
  /** per ogni tema, gli indici delle sue foto */
  perTema: number[][]
}

let promessa: Promise<Catalogo> | null = null

export function caricaCatalogo(): Promise<Catalogo> {
  promessa ??= import("@/data/catalogo.json")
    .then((m) => {
      const grezzo = m.default as unknown as CatalogoGrezzo
      const perTema: number[][] = grezzo.temi.map(() => [])
      grezzo.foto.forEach((f, n) => perTema[f[0]].push(n))
      return { ...grezzo, perTema }
    })
    .catch((e: unknown) => {
      promessa = null
      throw e
    })
  return promessa
}

export const urlFoto = (cat: Catalogo, n: number) => `/foto/${cat.ids[n]}.webp`
export const altFoto = (cat: Catalogo, n: number) => cat.foto[n][1]
export const coloriFoto = (cat: Catalogo, foto: number[]) =>
  foto.flatMap((n) => cat.foto[n][2])
export const riserva = (cat: Catalogo, temi: number[]) =>
  temi.flatMap((t) => cat.perTema[t])
