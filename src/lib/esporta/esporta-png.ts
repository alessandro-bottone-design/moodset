import type { Catalogo } from "@/lib/direzioni/catalogo"
import { COMPOSIZIONI } from "@/lib/tavola/composizioni"
import { famiglia } from "@/lib/tavola/font"
import { caricaFoto, caricaImmagine, copri, traccia } from "@/lib/tavola/foto"
import { urlFotoMia } from "@/lib/salvataggio/foto-mie"
import { disegna } from "@/lib/direzioni/illustrazioni"
import { normalizza } from "@/lib/direzioni/ricerca"
import { fotoUnsplashTavola, tinte, type Tavola } from "@/lib/tavola/tavola"
import { crediti, etichetteColori, firma, fontPronti, impaginaTitolo, type Riga } from "@/lib/tavola/titolo"
import { TOKEN } from "@/lib/token"

export const nomeFilePNG = (parola: string) =>
  `moodboard-${normalizza(parola).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "parola"}.png`

/** Cambia solo il parametro w dell'URL di Unsplash: gli altri restano byte per byte. */
function conLarghezza(url: string, [, , w, h]: number[]) {
  // una foto orizzontale in un riquadro alto va chiesta più larga del riquadro
  const serve = Math.min(2400, Math.ceil(Math.max(w, h * 1.5)))
  return /[?&]w=\d+/.test(url)
    ? url.replace(/([?&]w=)\d+/, `$1${serve}`)
    : `${url}${url.includes("?") ? "&" : "?"}w=${serve}`
}

async function scatto(cat: Catalogo | null, m: Tavola["immagini"][number], riquadro: number[]) {
  if (m.tipo === "unsplash") return caricaImmagine(conLarghezza(m.foto.url, riquadro))
  if (m.tipo === "foto") {
    if (!cat) throw new Error("catalogo non disponibile")
    return caricaFoto(cat, m.n)
  }
  if (m.tipo === "mia") {
    const url = await urlFotoMia(m.id)
    if (!url) throw new Error("foto personale non trovata")
    return caricaImmagine(url)
  }
  return null
}

function scrivi(x: CanvasRenderingContext2D, r: Riga) {
  x.font = `${r.peso} ${r.corpo}px ${famiglia(r.font)}`
  x.textAlign = r.allinea
  x.fillText(r.testo, r.x, r.y, r.larghezza)
}

/**
 * Disegna la tavola in un PNG 1920×1080, con la stessa composizione dello schermo.
 * Legge solo ciò che riceve: la tavola sullo schermo può cambiare mentre lavora.
 */
export async function creaPNG(cat: Catalogo | null, t: Tavola): Promise<Blob> {
  const g = COMPOSIZIONI[t.composizione]
  // i font vanno pronti prima di misurare, altrimenti il canvas usa il fallback
  const [foto] = await Promise.all([
    Promise.all(t.immagini.map((m, i) => scatto(cat, m, g.foto[i].riquadro))),
    fontPronti(t),
  ])
  const c = document.createElement("canvas")
  c.width = 1920
  c.height = 1080
  const x = c.getContext("2d")
  if (!x) throw new Error("canvas non disponibile")
  x.fillStyle = TOKEN.tavola
  x.fillRect(0, 0, 1920, 1080)
  x.imageSmoothingQuality = "high"
  g.foto.forEach((f, i) => {
    const m = t.immagini[i]
    const im = foto[i]
    x.save()
    traccia(x, f)
    x.clip()
    if (im) copri(x, im, ...f.riquadro)
    else if (m.tipo === "disegno") disegna(x, m.s, tinte(t, m.giro), ...f.riquadro)
    else if (m.tipo === "vuota") {
      x.fillStyle = m.colore
      x.fillRect(...f.riquadro)
    }
    x.restore()
  })
  g.colori.forEach(({ forma }, i) => {
    x.fillStyle = t.colori[i].hex
    traccia(x, forma)
    x.fill()
  })
  x.fillStyle = TOKEN.nero
  x.textBaseline = "alphabetic"
  ;[
    ...impaginaTitolo(t.parola, t.dir, t.font, t.composizione),
    ...etichetteColori(t).flat(),
    ...crediti(t),
    firma(t.composizione),
  ].forEach((r) => scrivi(x, r))
  return new Promise((ok, ko) =>
    c.toBlob((b) => (b ? ok(b) : ko(new Error("PNG vuoto"))), "image/png"),
  )
}

const tracciate = new Set<string>()

/** Segnala a Unsplash le foto della copia esportata, una volta sola per visita: ogni segnalazione consuma il limite orario. */
export async function tracciaDownload(t: Tavola) {
  const nuove = [...new Set(fotoUnsplashTavola(t).map((f) => f.downloadLocation))].filter((l) => !tracciate.has(l))
  nuove.forEach((l) => tracciate.add(l))
  await Promise.allSettled(nuove.map((downloadLocation) => fetch("/api/scarica", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ downloadLocation }),
    keepalive: true,
  })))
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
