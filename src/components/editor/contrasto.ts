import { rgbDaHex } from "@/lib/direzioni/palette"

const luminanza = (hex: string) =>
  rgbDaHex(hex)
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((somma, v, i) => somma + v * [0.2126, 0.7152, 0.0722][i], 0)

/** Contrasto WCAG tra due colori #RRGGBB. */
export function contrasto(a: string, b: string) {
  const [chiaro, scuro] = [luminanza(a), luminanza(b)].sort((x, y) => y - x)
  return (chiaro + 0.05) / (scuro + 0.05)
}

/** «8,2:1, si legge bene». Si tronca, così 4,49 non diventa un 4,5 che non c'è. */
export function contrastoInParole(r: number) {
  const giudizio = r >= 4.5 ? "si legge bene" : r >= 3 ? "si legge solo in grande" : "si legge male"
  return `${(Math.floor(r * 10) / 10).toFixed(1).replace(".", ",")}:1, ${giudizio}`
}
