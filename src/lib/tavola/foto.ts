import type { CSSProperties } from "react"
import { urlFoto, type Catalogo } from "@/lib/direzioni/catalogo"
import type { Forma, Riquadro } from "./composizioni"

const memoria = new Map<number, Promise<HTMLImageElement>>()

/** Quante volte ogni indirizzo è fallito: Firefox ricorda le risposte rovinate, e solo un indirizzo diverso le riscarica. */
const guasti = new Map<string, number>()

const ATTESA_FOTO = 20_000

/** Scarica un'immagine; fallisce se non arriva, anche quando il server non risponde. */
export function caricaImmagine(url: string): Promise<HTMLImageElement> {
  return new Promise((ok, ko) => {
    const im = new Image()
    im.crossOrigin = "anonymous"
    const volte = guasti.get(url) ?? 0
    const fallita = () => {
      window.clearTimeout(attesa)
      guasti.set(url, volte + 1)
      ko(new Error("immagine non arrivata: " + url))
    }
    const attesa = window.setTimeout(() => {
      // si abbandona la richiesta appesa; senza gestori, o svuotare src conterebbe un secondo guasto
      im.onload = im.onerror = null
      im.src = ""
      fallita()
    }, ATTESA_FOTO)
    im.onload = () => {
      window.clearTimeout(attesa)
      ok(im)
    }
    im.onerror = fallita
    im.src = volte ? `${url}#${volte}` : url
  })
}

/** Scarica una foto del catalogo una sola volta; ne tiene in memoria al massimo 60. */
export function caricaFoto(cat: Catalogo, n: number): Promise<HTMLImageElement> {
  let p = memoria.get(n)
  if (!p) {
    p = caricaImmagine(urlFoto(cat, n)).catch((e: unknown) => {
      memoria.delete(n)
      throw e
    })
    memoria.set(n, p)
    if (memoria.size > 60) {
      const prima = memoria.keys().next().value
      if (prima !== undefined) memoria.delete(prima)
    }
  }
  return p
}

/** Come object-fit: cover, ma su canvas. */
export function copri(
  ctx: CanvasRenderingContext2D,
  im: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const s = Math.max(w / im.width, h / im.height)
  const sw = w / s
  const sh = h / s
  ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h)
}

/** Posizione di un riquadro della base 1920×1080, in percentuale. */
export const posto = ([x, y, w, h]: Riquadro): CSSProperties => ({
  left: `${x / 19.2}%`,
  top: `${y / 10.8}%`,
  width: `${w / 19.2}%`,
  height: `${h / 10.8}%`,
})

/** La forma come clip-path relativo al suo riquadro. */
export function ritaglio(f: Forma) {
  if (f.tipo === "cerchio") return "ellipse(50% 50% at 50% 50%)"
  const [x, y, w, h] = f.riquadro
  return `polygon(${f.punti.map(([px, py]) => `${((px - x) / w) * 100}% ${((py - y) / h) * 100}%`).join(",")})`
}

/** La stessa forma come tracciato del canvas. */
export function traccia(ctx: CanvasRenderingContext2D, f: Forma) {
  ctx.beginPath()
  if (f.tipo === "cerchio") ctx.arc(f.cx, f.cy, f.r, 0, 2 * Math.PI)
  else f.punti.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)))
  ctx.closePath()
}

function dentro(f: Forma, x: number, y: number) {
  if (f.tipo === "cerchio") return Math.hypot(x - f.cx, y - f.cy) <= f.r
  let si = false
  f.punti.forEach(([ax, ay], i) => {
    const [bx, by] = f.punti[(i + 1) % f.punti.length]
    if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) si = !si
  })
  return si
}

/** Il primo punto, dall'alto, in cui un segno di `lato` unità sta tutto dentro la forma. */
export function angoloInterno(f: Forma, lato = 64): [number, number] {
  const [x, y, w, h] = f.riquadro
  for (let py = y + 16; py + lato <= y + h; py += 8) {
    for (let px = x + 16; px + lato <= x + w; px += 8) {
      if ([[px, py], [px + lato, py], [px, py + lato], [px + lato, py + lato]].every(([a, b]) => dentro(f, a, b))) return [px, py]
    }
  }
  return [x + w / 2, y + h / 2]
}
