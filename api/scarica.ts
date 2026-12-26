import { ErroreApiHttp, risposta, rispostaErrore } from './_lib/moodboard.js'

const PREFISSO = 'https://api.unsplash.com/photos/'

/** Linee guida Unsplash: da chiamare quando l'utente scarica la tavola. */
export async function POST(request: Request): Promise<Response> {
  try {
    const chiave = process.env.UNSPLASH_ACCESS_KEY
    if (!chiave) throw new ErroreApiHttp(503, { errore: 'chiavi-mancanti' })
    let dati: { downloadLocation?: unknown }
    try {
      dati = (await request.json()) as typeof dati
    } catch {
      throw new ErroreApiHttp(400, { errore: 'input-non-valido', dettaglio: 'JSON non valido' })
    }
    const loc = dati?.downloadLocation
    if (typeof loc !== 'string' || !loc.startsWith(PREFISSO) || loc.length > 300) {
      throw new ErroreApiHttp(400, { errore: 'input-non-valido', dettaglio: 'downloadLocation non valido' })
    }
    // Il prefisso da solo non basta (es. "…/photos/../me"): dopo il parsing accetto solo /photos/<id>/download.
    const url = new URL(loc)
    if (url.hostname !== 'api.unsplash.com' || !/^\/photos\/[\w-]+\/download$/.test(url.pathname)) {
      throw new ErroreApiHttp(400, { errore: 'input-non-valido', dettaglio: 'downloadLocation non valido' })
    }
    const res = await fetch(url, {
      headers: { Authorization: `Client-ID ${chiave}`, 'Accept-Version': 'v1' },
      signal: AbortSignal.timeout(8000),
    })
    if (res.status === 429 || (res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0')) {
      throw new ErroreApiHttp(429, { errore: 'limite-richieste' })
    }
    if (!res.ok) throw new ErroreApiHttp(502, { errore: 'errore-a-monte' })
    return risposta(204, null)
  } catch (e) {
    return rispostaErrore(e)
  }
}

export function GET(): Response {
  return risposta(405, { errore: 'metodo-non-consentito' }, { allow: 'POST' })
}
