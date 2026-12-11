// Font del titolo della tavola. Archivo è già nell'interfaccia; gli altri tre
// si scaricano (un solo peso, il 700) solo quando servono.

export type FontTitolo = "Archivo" | "Oswald" | "Playfair Display" | "Space Mono"

export const FONT_TITOLO: FontTitolo[] = ["Archivo", "Oswald", "Playfair Display", "Space Mono"]
export const FONT_SBLOCCABILI = FONT_TITOLO.filter((f) => f !== "Archivo")

const CSS: Record<FontTitolo, () => Promise<unknown>> = {
  Archivo: () => Promise.resolve(),
  Oswald: () => import("@fontsource/oswald/700.css"),
  "Playfair Display": () => import("@fontsource/playfair-display/700.css"),
  "Space Mono": () => import("@fontsource/space-mono/700.css"),
}

const FALLBACK: Record<FontTitolo, string> = {
  Archivo: "Arial, Helvetica, sans-serif",
  Oswald: '"Arial Narrow", Impact, sans-serif',
  "Playfair Display": "Georgia, serif",
  "Space Mono": "monospace",
}

export const famiglia = (f: FontTitolo) => `"${f}", ${FALLBACK[f]}`

const caricati = new Map<string, Promise<void>>()

/** Scarica il font e attende che sia pronto; se non arriva entro 2 secondi si usa il fallback. */
export function caricaFont(f: FontTitolo, peso: 400 | 700 = 700, testo = ""): Promise<void> {
  const chiave = `${f}/${peso}`
  let p = caricati.get(chiave)
  if (!p) {
    p = Promise.race([
      CSS[f]()
        .then(() => document.fonts?.load(`${peso} 90px "${f}"`, testo))
        .then(() => undefined),
      new Promise<void>((r) => setTimeout(r, 2000)),
    ]).catch(() => undefined)
    caricati.set(chiave, p)
  }
  return p
}
