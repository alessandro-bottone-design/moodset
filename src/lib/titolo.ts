import { useEffect, useState } from "react"
import { COMPOSIZIONI, GEOMETRIE, type IdComposizione } from "./composizioni"
import { caricaFont, famiglia, type FontTitolo } from "./font"
import type { Tavola } from "./tavola"

/* Tutto il testo della tavola, su base 1920×1080, misurato con measureText.
   Lo schermo (SVG) e il PNG (canvas) disegnano queste stesse righe. */

export interface Riga {
  testo: string
  x: number
  /** linea di base */
  y: number
  /** larghezza disegnata: il testo viene stretto se più largo del suo posto */
  larghezza: number
  corpo: number
  peso: 400 | 700
  font: FontTitolo
  allinea: "left" | "right" | "center"
}

let penna: CanvasRenderingContext2D | null = null
function misura(corpo: number, peso: number, font: FontTitolo) {
  penna ??= document.createElement("canvas").getContext("2d")
  if (!penna) throw new Error("canvas non disponibile")
  penna.font = `${peso} ${corpo}px ${famiglia(font)}`
  return penna
}

type Misura = (s: string) => number
type Dividi = (testo: string, w: number, larga: Misura) => string[]

/** Va a capo per parole; con "spezza" divide anche le parole più larghe del riquadro. */
function aCapo(testo: string, w: number, larga: Misura, spezza = false) {
  const out: string[] = []
  let riga = ""
  for (let parola of testo.split(/\s+/)) {
    const prova = riga ? riga + " " + parola : parola
    if (larga(prova) <= w) {
      riga = prova
      continue
    }
    if (riga) out.push(riga)
    while (spezza && larga(parola) > w && parola.length > 1) {
      let k = parola.length - 1
      while (k > 1 && larga(parola.slice(0, k)) > w) k--
      out.push(parola.slice(0, k))
      parola = parola.slice(k)
    }
    riga = parola
  }
  if (riga) out.push(riga)
  return out
}

/** Due righe di larghezza il più possibile uguale (per il titolo della Fascia). */
const bilanciate: Dividi = (testo, _w, larga) => {
  const p = testo.split(" ")
  let meglio = [testo]
  let minimo = Infinity
  for (let i = 1; i < p.length; i++) {
    const r = [p.slice(0, i).join(" "), p.slice(i).join(" ")]
    const l = Math.max(...r.map(larga))
    if (l < minimo) {
      minimo = l
      meglio = r
    }
  }
  return meglio
}

export const testoTitolo = (parola: string, dir: string, font: FontTitolo) => {
  const testo = `${parola}, ${dir}`
  return GEOMETRIE.font[font].maiuscolo ? testo.toLocaleUpperCase("it") : testo
}

export function impaginaTitolo(parola: string, dir: string, font: FontTitolo, composizione: IdComposizione): Riga[] {
  const t = COMPOSIZIONI[composizione].titolo
  const lh = GEOMETRIE.font[font].interlinea
  const testo = testoTitolo(parola, dir, font)

  /** Corpo più grande, da `da` ad `a`, che entra in larghezza, altezza e numero di righe. */
  function adatta(da: number, a: number, righeMax: number, dividi: Dividi) {
    for (let corpo = da; corpo >= a; corpo -= 2) {
      const x = misura(corpo, 700, font)
      const righe = dividi(testo, t.w, (s) => x.measureText(s).width)
      const m = righe.map((s) => x.measureText(s))
      const su = m[0].actualBoundingBoxAscent
      const alt = su + m[m.length - 1].actualBoundingBoxDescent + (righe.length - 1) * corpo * lh
      if (righe.length <= righeMax && alt <= t.h && m.every((v) => v.width <= t.w)) {
        return { corpo, righe, larghezze: m.map((v) => v.width), su, alt }
      }
    }
    return null
  }
  const pieno = t.allinea === "pieno"
  const a =
    // "pieno": una riga grande finché si può, altrimenti due righe bilanciate
    (pieno ? adatta(t.corpoMax, 140, 1, (s) => [s]) : null) ??
    adatta(t.corpoMax, t.corpoMin + 1, t.righe, pieno ? bilanciate : aCapo) ??
    // testi lunghissimi: spezza le parole e, se serve, scende sotto il corpo minimo senza tagliare
    adatta(t.corpoMin, 16, t.righe, (s, w, larga) => aCapo(s, w, larga, true))
  if (!a) return []
  const y = t.ancora === "centro" ? t.y + (t.h - a.alt) / 2 : t.y
  return a.righe.map((riga, i) => ({
    testo: riga, x: t.x, y: y + a.su + i * a.corpo * lh, larghezza: a.larghezze[i],
    corpo: a.corpo, peso: 700, font, allinea: "left",
  }))
}

function riga(
  testo: string, x: number, y: number, max: number,
  corpo: number, peso: 400 | 700, allinea: Riga["allinea"],
): Riga {
  const larghezza = Math.min(max, misura(corpo, peso, "Archivo").measureText(testo).width)
  return { testo, x, y, larghezza, corpo, peso, font: "Archivo", allinea }
}

/** Codice e nome sotto o accanto a ogni campione. */
export function etichetteColori(t: Tavola, composizione = t.composizione): Riga[][] {
  const e = GEOMETRIE.etichetta
  return COMPOSIZIONI[composizione].colori.map(({ forma, testo: { x, y, w, allinea } }, i) => {
    const { hex, nome } = t.colori[i]
    const m = misura(e.nome, 400, "Archivo")
    const larga = (s: string) => m.measureText(s).width
    // accanto al campione (Fascia) il nome ha una riga sola, sotto ne ha due
    const max = y < forma.riquadro[1] + forma.riquadro[3] ? 1 : 2
    const tutte = aCapo(nome, w, larga)
    const tenute = tutte.slice(0, max)
    if (tutte.length > max) tenute[max - 1] = tutte.slice(max - 1).join(" ")
    const nomi = tenute.map((s) => {
      if (larga(s) <= w) return s
      let n = s.length - 1
      while (n > 1 && larga(s.slice(0, n).trimEnd() + "…") > w) n--
      return s.slice(0, n).trimEnd() + "…"
    })
    return [
      riga(hex.toUpperCase(), x, y + 18, w, e.codice, 700, allinea),
      ...nomi.map((s, k) => riga(s, x, y + 18 + (k + 1) * e.interlinea, w, e.nome, 400, allinea)),
    ]
  })
}

export interface Credito extends Riga {
  /** posizione della foto nella tavola */
  i: number
  /** il nome dell'autore, accorciato se la riga non ci sta */
  autore: string
  linkAutore: string
  linkFoto: string
}

/** Solo le foto Unsplash hanno il credito in tavola. */
export function crediti(t: Tavola, composizione = t.composizione): Credito[] {
  const c = COMPOSIZIONI[composizione].crediti
  const m = misura(c.corpo, 400, "Archivo")
  const frase = (autore: string) => `Foto di ${autore} su Unsplash`
  return t.immagini
    .flatMap((im, i) => (im.tipo === "unsplash" ? [{ i, foto: im.foto }] : []))
    .map(({ i, foto }, k) => {
      let autore = foto.autore
      if (m.measureText(frase(autore)).width > c.w) {
        let n = autore.length
        while (n > 1 && m.measureText(frase(autore.slice(0, n) + "…")).width > c.w) n--
        autore = autore.slice(0, n) + "…"
      }
      return {
        ...riga(frase(autore), c.x, c.y + 18 + k * c.passo, c.w, c.corpo, 400, c.allinea),
        i, autore, linkAutore: foto.linkAutore, linkFoto: foto.linkFoto,
      }
    })
}

export function firma(composizione: IdComposizione): Riga {
  const f = COMPOSIZIONI[composizione].firma
  return riga("Moodset", f.x, f.y, 400, f.corpo, 700, f.allinea)
}

/** Aspetta i font della tavola: da chiamare prima di misurare per il PNG. */
export async function fontPronti(t: Tavola) {
  const titolo = testoTitolo(t.parola, t.dir, t.font)
  const piccoli = t.colori.map((c) => c.nome).join(" ") + t.immagini.map((m) => (m.tipo === "unsplash" ? m.foto.autore : "")).join(" ")
  await Promise.all([caricaFont(t.font, 700, titolo), caricaFont("Archivo", 700, "Moodset"), caricaFont("Archivo", 400, piccoli)])
  // caricaFont ricorda il primo testo: qui si chiedono anche i caratteri di questa tavola
  await Promise.race([
    Promise.all([
      document.fonts.load(`700 90px "${t.font}"`, titolo),
      document.fonts.load(`700 20px "Archivo"`, "Moodset #0123456789ABCDEF"),
      document.fonts.load(`400 18px "Archivo"`, piccoli + "Foto di su Unsplash…"),
    ]),
    new Promise((r) => setTimeout(r, 2000)),
  ]).catch(() => undefined)
}

/** Cambia quando arriva un font: chi misura il testo deve rifare i conti. */
export function useFontPronti(t: Tavola) {
  const [giro, setGiro] = useState(0)
  const chiave = `${t.font}|${t.parola}|${t.dir}`
  useEffect(() => {
    let vivo = true
    const rifai = () => vivo && setGiro((g) => g + 1)
    void fontPronti(t).then(rifai)
    document.fonts.addEventListener("loadingdone", rifai)
    return () => {
      vivo = false
      document.fonts.removeEventListener("loadingdone", rifai)
    }
    // i font dipendono solo da font e testi
  }, [chiave]) // eslint-disable-line react-hooks/exhaustive-deps
  return giro
}
