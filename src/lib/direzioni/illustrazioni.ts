import { colore, nomiDistinti, type Colore } from "./palette"

/* Parole fuori catalogo: illustrazioni calcolate dalle lettere. */

export const SOGGETTI = [
  "sole sull'orizzonte", "cerchi concentrici", "diagonali", "raggi",
  "finestre", "onde", "archi", "punti",
]

export function seme(s: string) {
  let h = 2166136261
  for (const c of s) {
    h ^= c.codePointAt(0) ?? 0
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function caso(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function daHSL(h: number, s: number, l: number): number[] {
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  return [0, 8, 4].map((n) => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))))
}

export function coloriInventati(r: () => number): Colore[] {
  const base = r() * 360
  const sat = 0.4 + r() * 0.4
  const salti = [0, 28, 180, 205, 332]
  return nomiDistinti([0.88, 0.68, 0.52, 0.36, 0.18].map((l) =>
    colore(daHSL((base + salti[Math.floor(r() * 5)]) % 360, sat, l + (r() - 0.5) * 0.08)),
  ))
}

export interface Composizione {
  nome: string
  desc: string
  disegni: number[]
  colori: Colore[]
}

export function composizioni(parola: string, giro: number): Composizione[] {
  return [0, 1, 2].map((i) => {
    const numero = giro * 3 + i + 1
    const r = caso(seme(parola + "/" + numero))
    const colori = coloriInventati(r)
    const base = Math.floor(r() * 8)
    return {
      nome: `Disegni ${numero}`,
      desc: `Forme nate dalle lettere: ${[...new Set(colori.map((c) => c.nome))].slice(0, 3).join(", ")}.`,
      disegni: [0, 1, 2, 3, 4].map((k) => (base + k) % 8),
      colori,
    }
  })
}

/** Disegna uno degli 8 soggetti in un rettangolo, con 5 colori. */
export function disegna(
  ctx: CanvasRenderingContext2D,
  soggetto: number,
  colori: string[],
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const [a, b, c, d, e] = colori
  const m = Math.min(w, h)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.translate(x, y)
  const box = (col: string, px: number, py: number, pw: number, ph: number) => {
    ctx.fillStyle = col
    ctx.fillRect(px, py, pw, ph)
  }
  const disco = (col: string, px: number, py: number, r: number) => {
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const poli = (col: string, pts: number[][]) => {
    ctx.fillStyle = col
    ctx.beginPath()
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])))
    ctx.fill()
  }
  box(a, 0, 0, w, h)
  switch (soggetto) {
    case 0:
      disco(b, w * 0.62, h * 0.52, m * 0.3)
      box(c, 0, h * 0.62, w, h * 0.38)
      box(d, 0, h * 0.74, w, h * 0.26)
      box(e, 0, h * 0.88, w, h * 0.12)
      break
    case 1:
      ;[b, c, d, e, a].forEach((col, i) => disco(col, w * 0.45, h * 0.5, m * (0.48 - i * 0.09)))
      break
    case 2:
      poli(b, [[0, h], [w, 0], [w, h]])
      poli(c, [[w * 0.25, h], [w, h * 0.25], [w, h]])
      poli(d, [[w * 0.55, h], [w, h * 0.55], [w, h]])
      disco(e, w * 0.25, h * 0.28, m * 0.14)
      break
    case 3:
      for (let i = 0; i < 16; i++) {
        const s = (i * Math.PI) / 8, f = s + Math.PI / 16, R = w + h
        poli(i % 2 ? b : c, [
          [w * 0.5, h],
          [w * 0.5 + Math.cos(s) * R, h + Math.sin(s) * R],
          [w * 0.5 + Math.cos(f) * R, h + Math.sin(f) * R],
        ])
      }
      disco(d, w * 0.5, h, m * 0.28)
      disco(e, w * 0.5, h, m * 0.14)
      break
    case 4:
      ;([[0.08, 0.1, b], [0.54, 0.1, c], [0.08, 0.54, d], [0.54, 0.54, e]] as const).forEach(
        ([px, py, col]) => box(col, w * px, h * py, w * 0.38, h * 0.36),
      )
      box(a, w * 0.26, h * 0.1, w * 0.02, h * 0.36)
      break
    case 5:
      ;[b, c, d, e].forEach((col, i) => {
        const base = h * (0.3 + i * 0.18)
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.moveTo(0, base)
        ctx.bezierCurveTo(w * 0.25, base - h * 0.18, w * 0.5, base + h * 0.14, w, base - h * 0.05)
        ctx.lineTo(w, h)
        ctx.lineTo(0, h)
        ctx.fill()
      })
      break
    case 6:
      ;[b, c, d, e].forEach((col, i) => {
        const r = m * (0.52 - i * 0.11)
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.arc(w * 0.5, h * 0.72, r, Math.PI, 0)
        ctx.lineTo(w * 0.5 + r, h)
        ctx.lineTo(w * 0.5 - r, h)
        ctx.fill()
      })
      break
    default:
      for (let r = 0; r < 4; r++)
        for (let k = 0; k < 5; k++)
          disco([b, c, d, e][(r + k) % 4], (w * (k + 0.5)) / 5, (h * (r + 0.5)) / 4, Math.min(w / 5, h / 4) * 0.34)
  }
  ctx.restore()
}
