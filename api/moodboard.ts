import { creaMoodboard, ErroreApiHttp, risposta, rispostaErrore, validaRichiesta } from './_lib/moodboard.js'

// 24 ore nella rete di Vercel (l'intestazione non arriva al browser), poi un giorno in cui
// serve la copia vecchia mentre la rinnova. Il browser rivalida sempre. Gli errori restano `no-store`.
const CONSERVA = {
  'cache-control': 'public, max-age=0, must-revalidate',
  'vercel-cdn-cache-control': 'max-age=86400, stale-while-revalidate=86400',
}

/** Prima ricerca di una parola. */
export async function GET(request: Request): Promise<Response> {
  try {
    const parola = new URL(request.url).searchParams.get('parola') ?? undefined
    const valida = validaRichiesta({ parola }).parola
    const esito = await creaMoodboard({ parola: valida.normalize('NFC').toLocaleLowerCase('it') }, process.env)
    return risposta(200, esito, CONSERVA)
  } catch (e) {
    return rispostaErrore(e)
  }
}

/** «Altre 3» e «Affina»: non si conservano. */
export async function POST(request: Request): Promise<Response> {
  try {
    let dati: unknown
    try {
      dati = await request.json()
    } catch {
      throw new ErroreApiHttp(400, { errore: 'input-non-valido', dettaglio: 'JSON non valido' })
    }
    const richiesta = validaRichiesta(dati)
    const esito = await creaMoodboard(richiesta, process.env)
    return risposta(200, esito)
  } catch (e) {
    return rispostaErrore(e)
  }
}
