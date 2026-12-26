import type { Catalogo, DirezioneScritta } from "./catalogo"

export const normalizza = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/\s+/g, " ")
    .trim()

const VUOTE = new Set([
  "con", "del", "dei", "della", "delle", "degli", "dello", "nel", "nella",
  "sul", "sulla", "per", "tra", "fra", "una", "uno", "gli", "che", "non",
  "piu", "molto", "mio", "mia",
])

const SCAMBI: Record<string, string[]> = { i: ["o", "e"], e: ["a", "i"], o: ["i"], a: ["e"] }

/** Cerca la parola nel catalogo, provando singolare e plurale. */
function trova(cat: Catalogo, w: string): string | null {
  if (Object.hasOwn(cat.parole, w)) return w
  if (w.length < 4) return null
  const fine = w.slice(-1)
  const prove = (SCAMBI[fine] ?? []).map((v) => w.slice(0, -1) + v)
  if (fine === "i") prove.push(w + "o", w.replace(/([cg])hi$/, "$1o")) // ghiacciai, boschi
  if (fine === "e") prove.push(w.replace(/([cg])he$/, "$1a")) // barche
  return prove.find((p) => Object.hasOwn(cat.parole, p)) ?? null
}

export type TipoParola = "libera" | "principale" | "catalogo"

export interface Riconoscimento {
  n: string
  chiavi: string[]
  temi: number[]
  principale: DirezioneScritta[] | null
  tipo: TipoParola
  parziale: boolean
}

export function riconosci(cat: Catalogo, testo: string): Riconoscimento {
  const n = normalizza(testo)
  let chiavi = [trova(cat, n)].filter((k): k is string => k !== null)
  if (!chiavi.length) {
    const pezzi = n.split(/[^a-z0-9]+/).filter((t) => t.length > 2 && !VUOTE.has(t))
    chiavi = [...new Set(pezzi.map((p) => trova(cat, p)).filter((k): k is string => k !== null))]
  }
  const temi = [...new Set(chiavi.flatMap((k) => cat.parole[k]))].filter(
    (t) => cat.perTema[t].length,
  )
  const principale =
    (Object.hasOwn(cat.principali, n) ? cat.principali[n] : null) ||
    (chiavi.length === 1 && Object.hasOwn(cat.principali, chiavi[0])
      ? cat.principali[chiavi[0]]
      : null)
  const tipo: TipoParola = !temi.length ? "libera" : principale ? "principale" : "catalogo"
  return { n, chiavi, temi, principale, tipo, parziale: chiavi.length > 0 && chiavi.join(" ") !== n }
}

/** La parola come la scrive l'utente nel campo: spazi puliti, 40 caratteri, minuscola. */
export const pulisciParola = (valore: string) =>
  valore.trim().replace(/\s+/g, " ").toLowerCase()
    // si taglia dopo il minuscolo, che può allungare («İ»); mezza emoji in fondo si toglie
    .slice(0, 40).replace(/[\uD800-\uDBFF]$/, "")
