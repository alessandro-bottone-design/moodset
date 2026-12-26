import { FONT_TITOLO } from "@/lib/tavola/font"
import type { DirezioneAI, FotoUnsplash, RichiestaMoodboard, RispostaMoodboard } from "./tipi-api"

export const ESADECIMALE = /^#[0-9a-f]{6}$/i
export const oggetto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object"

function urlValido(v: unknown, host: string[], percorso?: RegExp): v is string {
  if (typeof v !== "string" || v.length > 2048) return false
  try {
    const url = new URL(v)
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      host.includes(url.hostname) && (!percorso || percorso.test(url.pathname))
  } catch {
    return false
  }
}

export function fotoUnsplashValida(v: unknown): v is FotoUnsplash {
  const immagini = ["images.unsplash.com", "plus.unsplash.com"]
  const pagine = ["unsplash.com", "www.unsplash.com"]
  return oggetto(v) && typeof v.id === "string" && /^[\w-]{1,100}$/.test(v.id) &&
    typeof v.alt === "string" && typeof v.autore === "string" &&
    typeof v.colore === "string" && ESADECIMALE.test(v.colore) &&
    urlValido(v.url, immagini) && urlValido(v.urlPiccola, immagini) &&
    urlValido(v.linkAutore, pagine) && urlValido(v.linkFoto, pagine) &&
    urlValido(v.downloadLocation, ["api.unsplash.com"], /^\/photos\/[\w-]+\/download$/)
}

function direzioneValida(v: unknown): v is DirezioneAI {
  return oggetto(v) && typeof v.nome === "string" && typeof v.desc === "string" &&
    typeof v.query === "string" && typeof v.perche === "string" &&
    FONT_TITOLO.some((font) => font === v.font) &&
    Array.isArray(v.palette) && v.palette.length === 5 && v.palette.every((c: unknown) =>
      oggetto(c) && typeof c.hex === "string" && ESADECIMALE.test(c.hex) && typeof c.nome === "string",
    ) &&
    Array.isArray(v.foto) && v.foto.length === 5 && v.foto.every(fotoUnsplashValida) &&
    Array.isArray(v.riserva) && v.riserva.every(fotoUnsplashValida)
}

export async function chiediMoodboard(
  parola: string,
  opzioni: Omit<RichiestaMoodboard, "parola"> = {},
  segnale?: AbortSignal,
): Promise<RispostaMoodboard> {
  const timeout = AbortSignal.timeout(15_000)
  const signal = segnale ? AbortSignal.any([segnale, timeout]) : timeout
  // La prima ricerca va in GET, che Vercel conserva: la parola normalizzata dà a tutti lo stesso indirizzo.
  const prima = Object.values(opzioni).every((v) => v === undefined)
  const risposta = await (prima
    ? fetch(`/api/moodboard?${new URLSearchParams({
        parola: parola.trim().replace(/\s+/g, " ").normalize("NFC").toLocaleLowerCase("it"),
      })}`, { signal })
    : fetch("/api/moodboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parola, ...opzioni }),
        signal,
      }))
  if (!risposta.ok) throw new Error("Moodboard non disponibile")
  const dati: unknown = await risposta.json()
  if (!oggetto(dati) || dati.fonte !== "ai" || typeof dati.parola !== "string" ||
    !Array.isArray(dati.direzioni) || dati.direzioni.length !== (opzioni.affina ? 1 : 3) ||
    !dati.direzioni.every(direzioneValida)) {
    throw new Error("Risposta moodboard incompleta")
  }
  return { fonte: dati.fonte, parola, direzioni: dati.direzioni }
}
