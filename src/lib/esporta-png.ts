import type { Catalogo } from "./catalogo"
import { caricaFont, famiglia, type FontTitolo } from "./font"
import { caricaFoto, copri } from "./foto"
import { disegna } from "./illustrazioni"
import { normalizza } from "./ricerca"
import { ALTEZZA_CAMPIONE, COL, IMG, tinte, type Tavola } from "./tavola"
import { TOKEN } from "./token"

export const nomeFilePNG = (parola: string) =>
  `moodboard-${normalizza(parola).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "parola"}.png`

/**
 * Disegna la tavola in un PNG 1920×1080, con la stessa composizione dell'anteprima.
 * Legge solo ciò che riceve: la tavola sullo schermo può cambiare mentre lavora.
 */
export async function creaPNG(cat: Catalogo, t: Tavola, font: FontTitolo): Promise<Blob> {
  const titolo = `${t.parola}, ${t.dir}`
  // i font vanno pronti prima di disegnare, altrimenti il canvas usa il fallback
  await Promise.all([
    caricaFont(font, 700, titolo),
    caricaFont("Archivo", 700, "Moodset"),
    caricaFont("Archivo", 400, t.colori.map((c) => `${c.hex} ${c.nome}`).join(" ")),
  ])
  const foto = await Promise.all(t.immagini.map((m) => (m.tipo === "foto" ? caricaFoto(cat, m.n) : null)))
  const c = document.createElement("canvas")
  c.width = 1920
  c.height = 1080
  const x = c.getContext("2d")
  if (!x) throw new Error("canvas non disponibile")
  x.fillStyle = TOKEN.carta
  x.fillRect(0, 0, 1920, 1080)
  x.fillStyle = TOKEN.nero
  x.textBaseline = "middle"
  x.font = `700 90px ${famiglia(font)}`
  x.fillText(titolo, 60, 100, 1500)
  x.textAlign = "right"
  x.font = `700 40px ${famiglia("Archivo")}`
  x.fillText("Moodset", 1860, 100)
  x.textAlign = "left"
  IMG.forEach((r, i) => {
    const im = foto[i]
    const m = t.immagini[i]
    if (im) copri(x, im, ...r)
    else if (m.tipo === "disegno") disegna(x, m.s, tinte(t, m.giro), ...r)
  })
  COL.forEach(([px, py, w, h], i) => {
    x.fillStyle = t.colori[i].hex
    x.fillRect(px, py, w, ALTEZZA_CAMPIONE)
    x.fillStyle = TOKEN.nero
    x.font = `400 30px ${famiglia("Archivo")}`
    x.fillText(`${t.colori[i].hex} ${t.colori[i].nome}`, px, py + ALTEZZA_CAMPIONE + (h - ALTEZZA_CAMPIONE) / 2, w)
  })
  return new Promise((ok, ko) =>
    c.toBlob((b) => (b ? ok(b) : ko(new Error("PNG vuoto"))), "image/png"),
  )
}

/** Avvia il download di un file dal browser. */
export function scaricaBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = nome
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
