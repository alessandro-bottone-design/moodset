import { urlFoto, type Catalogo } from "./catalogo"

const memoria = new Map<number, Promise<HTMLImageElement>>()

/** Scarica una foto una sola volta; ne tiene in memoria al massimo 60. */
export function caricaFoto(cat: Catalogo, n: number): Promise<HTMLImageElement> {
  let p = memoria.get(n)
  if (!p) {
    p = new Promise<HTMLImageElement>((ok, ko) => {
      const im = new Image()
      im.onload = () => ok(im)
      im.onerror = () => {
        memoria.delete(n)
        ko(new Error("foto " + n))
      }
      im.src = urlFoto(cat, n)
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
