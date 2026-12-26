/* La parola diventa architettura: ogni lettera è un blocco appoggiato sulla stessa linea di base,
   sopra e di fianco moduli geometrici riempiono il resto. Stessi argomenti, stessa disposizione.
   Qui si calcola soltanto; disegna components/home/Manifesto.tsx. */
import type { Tinta, TipoForma } from "@/components/comuni/Forma"

/** Riquadro dell'inchiostro a corpo 1000, con l'origine sulla linea di base. */
export interface Glifo { x: number; y: number; w: number; h: number }

export interface Blocco {
  id: string
  x: number
  y: number
  w: number
  h: number
  sfondo: Tinta
  segno: Tinta
  tipo: TipoForma
  /** filetti, sopra gli altri blocchi */
  sopra?: boolean
  /** lettera: riquadro dell'inchiostro e posizione dentro il blocco */
  lettera?: { testo: string; g: Glifo; x: number; y: number; w: number; h: number }
}

const MASSIMO_CARATTERI = 40

/* Scritture che legano le lettere: separarle le renderebbe illeggibili, la parola resta intera. */
const LEGATE = /[\p{sc=Arabic}\p{sc=Hebrew}\p{sc=Devanagari}\p{sc=Bengali}\p{sc=Tamil}\p{sc=Thai}]/u
const DA_DESTRA = /[\p{sc=Arabic}\p{sc=Hebrew}]/u
/* emoji e ideogrammi: si disegnano con le loro proporzioni */
const INTERI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}\u20e3]/u

const segmenti = new Intl.Segmenter("it")
const grafemi = (s: string) => Array.from(segmenti.segment(s), (x) => x.segment)

type Unita = string
/** null è lo spazio fra due parole */
type Riga = (Unita | null)[]

const lunga = (u: Unita | null) => (u === null || !LEGATE.test(u) ? 1 : grafemi(u).length)
const lunghezza = (r: Riga) => r.reduce((s, u) => s + lunga(u), 0)

function caso(testo: string) {
  let h = 2166136261
  for (const c of testo) h = Math.imul(h ^ c.codePointAt(0)!, 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h ^= h >>> 13
    return (h >>> 0) / 4294967296
  }
}

const VOCALE = /^[aeiouàèéìíòóùú]$/i
/** Il confine di sillaba più vicino, al massimo tre lettere prima; se non c'è, il punto chiesto. */
function inSillaba(p: Unita[], i: number) {
  for (let t = i; t > i - 4 && t > 1; t--) {
    const [prima, qui, dopo] = [p[t - 1], p[t], p[t + 1] ?? ""]
    if (VOCALE.test(qui) || !/^\p{L}$/u.test(qui)) continue
    if (VOCALE.test(prima)) {
      // «pa-ne», «pa-dre», «ba-gno», ma non «pa-rte»
      if (VOCALE.test(dopo) || /^([bcdfgptv][lr]|gn|[cg]h|s[^s])$/i.test(qui + dopo)) return t
    } else if (/^[lmnr]$/i.test(prima) || prima.toLowerCase() === qui.toLowerCase()) return t
  }
  return i
}

/** Divide in al massimo q righe. A capo fra le parole; una parola si spezza (con trattino) solo se non ci sta. */
function inRighe(parole: Unita[][], n: number, q: number): Riga[] {
  const max = Math.max(Math.ceil(n / q) + 2, 8)
  const pezzi = parole.flatMap((p) => {
    if (p.length <= max) return [p]
    const k = Math.ceil(p.length / max)
    const l = Math.ceil(p.length / k)
    const tagli = [0, ...Array.from({ length: k - 1 }, (_, i) => inSillaba(p, (i + 1) * l)), p.length]
    return Array.from({ length: k }, (_, i) => [...p.slice(tagli[i], tagli[i + 1]), ...(i < k - 1 ? ["-"] : [])])
  })
  for (let largo = Math.ceil(n / q); ; largo++) {
    const righe: Riga[] = []
    let spezzata = false
    for (const p of pezzi) {
      const ultima = righe[righe.length - 1]
      if (ultima && !spezzata && lunghezza(ultima) + 1 + lunghezza(p) <= largo) ultima.push(null, ...p)
      else righe.push([...p])
      spezzata = p[p.length - 1] === "-" && p.length > 1
    }
    if (righe.length <= q || largo >= MASSIMO_CARATTERI) return righe
  }
}

type Stile = [sfondo: Tinta, segno: Tinta]
const STILI: Stile[] = [["nero", "carta"], ["rosso", "carta"], ["carta", "nero"], ["rosso", "carta"], ["nero", "carta"], ["carta", "rosso"], ["carta2", "nero"]]
/* con le frasi lunghe ogni parola ha un colore solo, e il nero resta agli spazi */
const STILI_PAROLA: Stile[] = [["rosso", "carta"], ["carta", "nero"], ["carta2", "nero"]]
const famiglia = (c?: Tinta) => (c === "carta2" ? "carta" : c)
const SFONDI: Tinta[] = ["nero", "rosso", "carta", "rosso", "carta2"]
const SEGNI: Record<Tinta, Tinta[]> = { nero: ["rosso", "carta"], rosso: ["nero", "carta"], carta: ["nero", "rosso"], carta2: ["nero", "rosso"] }

const forme = (q: number): TipoForma[] =>
  q > 1.7 ? ["freccia", "semi", "righe", "gradoni"]
  : q < 0.65 ? ["semiLato", "taglio", "righe", "quarto", "gradoni"]
  : ["quarto", "raggi", "cerchi", "quarto2", "punti", "semi"]

/**
 * La disposizione del manifesto in un campo W per H.
 * `misura` dà l'inchiostro di un carattere; `variante` rimescola tutto tenendo la parola (attesa).
 */
export function piano(testo: string, W: number, H: number, misura: (u: string) => Glifo, variante = 0): Blocco[] {
  if (W < 1 || H < 1) return []
  const pulito = testo.normalize("NFC").trim().replace(/\s+/g, " ")
  const caratteri = grafemi(pulito).slice(0, MASSIMO_CARATTERI).join("").toLocaleUpperCase("it")
  let parole: Unita[][] = caratteri.split(" ").filter(Boolean).map((p) => (LEGATE.test(p) ? [p] : grafemi(p)))
  if (!parole.length) return []
  if (DA_DESTRA.test(parole[0][0])) parole = parole.reverse()
  const n = parole.reduce((s, p) => s + lunghezza(p), 0)
  const conSpazi = n + parole.length - 1
  const fitta = conSpazi > 16 || parole.length > 3
  const stretto = W < 600

  const r = caso(variante ? `${caratteri}#${variante}` : caratteri)
  const scegli = <T,>(a: T[]) => a[Math.floor(r() * a.length)]

  /* Righe: fino a 11 lettere una, poi due. Se le lettere verrebbero troppo stirate (frasi lunghe,
     schermi stretti) si sceglie il numero di righe che le tiene più vicine alle loro proporzioni. */
  let righe = inRighe(parole, n, conSpazi <= 11 ? 1 : 2)
  if (fitta || W < H * 1.2) {
    let migliore = Infinity
    for (let q = 1; q <= 5; q++) {
      const prova = inRighe(parole, n, q)
      const cella = (W * 0.86) / Math.max(...prova.map(lunghezza)) / (H / prova.length)
      const voto = Math.abs(Math.log(cella / 0.5))
      if (voto < migliore) [migliore, righe] = [voto, prova]
    }
  }

  const out: Blocco[] = []
  let ultima: TipoForma | "" = ""
  let sfondoPrima: Tinta | undefined
  const modulo = (id: string, x: number, y: number, w: number, h: number, escluso?: Tinta, scelta?: TipoForma[]) => {
    if (w < 1 || h < 1) return
    let tipo: TipoForma, sfondo: Tinta
    do tipo = scegli(scelta ?? forme(w / h)); while (tipo === ultima)
    do sfondo = scegli(SFONDI); while (famiglia(sfondo) === famiglia(sfondoPrima) || famiglia(sfondo) === famiglia(escluso))
    ultima = tipo
    sfondoPrima = sfondo
    out.push({ id, tipo, sfondo, segno: scegli(SEGNI[sfondo]), x, y, w, h })
  }
  const pieno = (id: string, tinta: Tinta, x: number, y: number, w: number, h: number, sopra?: boolean) =>
    out.push({ id, tipo: "pieno", sfondo: tinta, segno: tinta, x, y, w, h, sopra })

  /* Blocco laterale fuori scala: si restringe quando la parola si allunga. */
  let lato = W * (fitta ? (stretto ? 0 : 0.12) : n <= 9 ? 0.24 : n <= 11 ? 0.16 : 0.18)
  const pesiRighe = fitta ? righe.map(() => 1) : righe.length === 1 ? [1] : righe.length === 2 ? [1.3, 1] : righe.map((_, i) => [1.25, 0.85, 1.1, 0.9, 1][i])
  const sommaRighe = pesiRighe.reduce((a, b) => a + b)
  const maxLung = Math.max(...righe.map(lunghezza))
  const campoW = fitta ? W - lato : Math.min(W - lato, maxLung * (H / righe.length) * 0.72)
  lato = W - campoW
  /* in attesa il blocco laterale non cambia lato: le lettere non attraversano lo schermo */
  const aSinistra = variante ? caso(caratteri)() < 0.5 : r() < 0.5
  let x0 = aSinistra ? lato : 0
  if (lato > W * 0.42) {
    /* parole cortissime: due blocchi, uno per lato */
    const a = lato * 0.38
    x0 = a
    modulo("s1", 0, 0, a, H)
    modulo("s2", a + campoW, 0, lato - a, H * 0.62)
    modulo("s3", a + campoW, H * 0.62, lato - a, H * 0.38)
  } else if (lato >= 1) {
    const sx = aSinistra ? 0 : campoW
    const taglio = H * scegli([0.58, 0.66, 0.42])
    modulo("s1", sx, 0, lato, taglio, undefined, ["raggi", "cerchi", "quarto"])
    modulo("s2", sx, taglio, lato, H - taglio, undefined, aSinistra ? ["freccia", "semi", "freccia"] : ["semi", "gradoni", "cerchi"])
  }

  const capH = misura("H").h
  /* margine unico per tutta la composizione: le lettere stanno sulla stessa linea */
  const margine = Math.max(8, Math.min(24, (W / conSpazi) * 0.1, H * 0.025))

  /* dove cade l'inchiostro dentro un blocco w per h */
  const lettera = (u: Unita, g: Glifo, w: number, h: number) => {
    /* il margine sotto è uguale per tutte; di lato si stringe nelle celle sottili */
    const m = Math.min(margine, h * 0.12)
    let gw = w - 2 * Math.min(m, w * 0.12)
    let gh = h - 2 * m
    const nat = g.w / g.h
    const q = gw / gh / nat
    const intera = INTERI.test(u)
    const [minimo, massimo] = intera ? [0.85, 1.15] : fitta ? [0.5, 1.25] : [0.22, 1.5]
    if (q > massimo) gw = gh * nat * massimo
    if (q < minimo) gh = gw / nat / minimo
    if (u === "I" || u === "1") gw = Math.min(gw, w * 0.46, gh * 0.24)
    let alto = h - m - gh
    /* punteggiatura: la sua taglia e la sua altezza sulla riga, senza ingrandirla */
    if (!intera && g.h < capH * 0.7) {
      const s = (h - 2 * m) / capH
      gh = g.h * s
      gw = Math.min(w - 2 * m, gh * nat)
      alto = Math.max(m, Math.min(h - gh, h - m + g.y * s))
    }
    return { testo: u, g, x: Math.round((w - gw) / 2), y: Math.round(alto), w: Math.max(1, Math.round(gw)), h: Math.max(1, Math.round(gh)) }
  }

  let ultimoSfondo: Tinta | undefined
  let ultimoStile: Stile | undefined
  let y = 0
  let k = 0
  let parola = 0
  const nat = (u: Unita, g: Glifo) =>
    u === "I" ? 0.36 : INTERI.test(u) ? 0.8 : LEGATE.test(u) ? Math.max(0.5, g.w / 1000) : Math.min(0.62, Math.max(0.3, g.w / 1000 + 0.06))
  const pesoRiga = (riga: Riga) => riga.reduce((s, u) => s + (u === null ? 0.55 : nat(u, misura(u))), 0)
  /* con le frasi lunghe una riga corta non si allarga fino in fondo: il resto va a un modulo */
  const pesoMinimo = fitta ? 0.8 * Math.max(...righe.map(pesoRiga)) : 0

  righe.forEach((riga, i) => {
    const hr = i === righe.length - 1 ? H - y : (H * pesiRighe[i]) / sommaRighe
    const celle = riga.map((u) => {
      if (u === null) return { u, g: null, peso: fitta ? 0.55 : 0.42 }
      const g = misura(u)
      return { u, g, peso: nat(u, g) * (!fitta && u !== "I" ? scegli([0.8, 1, 1, 1.45]) : 1) }
    })
    const somma = Math.max(pesoMinimo, celle.reduce((a, c) => a + c.peso, 0))
    /* gruppi di 1-3 lettere con la stessa altezza */
    const quote = fitta ? [1] : righe.length === 1 ? [0.6, 0.72, 0.86, 1] : [0.76, 1, 1]
    let x = x0
    let j = 0
    let prima = -1
    while (j < celle.length) {
      const gruppo = celle.slice(j, j + 1 + Math.floor(r() * 3))
      let q: number
      do q = scegli(quote); while (quote.length > 1 && (q === prima || (k === 0 && q < 0.7)))
      prima = q
      const gx = x
      const hl = hr * q
      let sfondoGruppo: Tinta | undefined
      for (const c of gruppo) {
        const w = (campoW * c.peso) / somma
        if (c.u === null || !c.g) {
          pieno(`l${k}`, "nero", x, y + hr - hl, w, hl)
          parola++
        } else {
          let st: Stile
          if (fitta) st = STILI_PAROLA[parola % STILI_PAROLA.length]
          else {
            do st = scegli(STILI); while (famiglia(st[0]) === famiglia(ultimoSfondo))
            /* la I è un'asta sola: prende il fondo del vicino, altrimenti i margini sembrano altre aste */
            if (c.u === "I" && ultimoStile) st = ultimoStile
            /* accanto a uno spazio (blocco nero vuoto) il fondo non è mai nero */
            if (st[0] === "nero" && (celle[j - 1]?.u === null || celle[j + 1]?.u === null)) st = ["carta", "nero"]
          }
          ultimoStile = st
          ultimoSfondo = sfondoGruppo = st[0]
          out.push({
            id: `l${k}`, tipo: "pieno", sfondo: st[0], segno: st[1], x, y: y + hr - hl, w, h: hl,
            lettera: lettera(c.u, c.g, Math.round(w), Math.round(hl)),
          })
        }
        x += w
        j++
        k++
      }
      modulo(`m${k}`, gx, y, x - gx, hr - hl, sfondoGruppo)
      /* filetto fra modulo e lettere: le forme non si saldano alle aste */
      if (q < 1)
        for (const b of out.filter((b) => b.lettera && b.y === y + hr - hl && b.x >= gx && b.x < x))
          pieno(`r${b.id}`, b.sfondo === "nero" ? "carta" : "nero", b.x, b.y - 6, b.w, 12, true)
    }
    if (x0 + campoW - x >= 8) modulo(`p${i}`, x, y, x0 + campoW - x, hr, ultimoSfondo)
    y += hr
    parola++
    if (i < righe.length - 1) {
      const spesso = fitta ? 16 : 8
      pieno(`f${i}`, "nero", x0, y - spesso / 2, campoW, spesso, true)
    }
  })

  /* bordi su pixel interi, senza fessure fra blocchi vicini */
  return out.map((b) => {
    const x = Math.round(b.x)
    const yy = Math.round(b.y)
    return { ...b, x, y: yy, w: Math.round(b.x + b.w) - x, h: Math.round(b.y + b.h) - yy }
  })
}
