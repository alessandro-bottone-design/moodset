import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import { Link, useLocation } from "react-router"
import { Pause, Play } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { Caricamento } from "@/components/comuni/Caricamento"
import { Manifesto } from "@/components/home/Manifesto"
import { Errore } from "@/components/comuni/Messaggi"
import { Miniatura } from "@/components/tavola/Miniatura"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { chiediMoodboard } from "@/lib/direzioni/ai"
import { leggiCronologia } from "@/lib/salvataggio/condividi"
import { direzioneUnsplash } from "@/lib/direzioni/direzioni"
import { pulisciParola, riconosci } from "@/lib/direzioni/ricerca"
import type { Tavola } from "@/lib/tavola/tavola"
import { cn } from "@/lib/utils"
import { useMoodset } from "@/stato/contesto"
import { useSchermata } from "@/stato/useSchermata"
import { TESTI } from "@/data/testi"
import "@/styles/manifesto.css"

const RECENTI = 3

export default function Parola() {
  const { stato, modifica, cat, caricaCat, vai, cerca: query, essenziale, fermo, alternaFermo } = useMoodset()
  const location = useLocation()
  const h1 = useSchermata("Parola")
  const ridotto = useReducedMotion()
  const campo = useRef<HTMLInputElement>(null)
  const nuova = (location.state as { nuova?: boolean } | null)?.nuova === true
  const [valore, setValore] = useState(nuova ? "" : stato.parola)
  const [errore, setErrore] = useState("")
  const [carico, setCarico] = useState("")
  const [lento, setLento] = useState(false)
  const [conAI, setConAI] = useState(false)
  const [salvate] = useState(leggiCronologia)
  const richiesta = useRef<AbortController | null>(null)
  /* ferma solo l'AI: la ricerca continua nel catalogo */
  const richiestaAI = useRef<AbortController | null>(null)
  useEffect(() => () => richiesta.current?.abort(), [])

  // "Nuova parola": il campo è vuoto e ha il focus
  useEffect(() => {
    if (nuova) campo.current?.focus()
  }, [nuova])

  // le miniature delle foto del catalogo hanno bisogno del catalogo
  const serveCat = salvate.length > 0
  useEffect(() => {
    if (serveCat) caricaCat().catch(() => {})
  }, [serveCat, caricaCat])

  useEffect(() => {
    if (!conAI) return
    const attesa = window.setTimeout(() => setLento(true), 6000)
    return () => window.clearTimeout(attesa)
  }, [conAI])

  async function cerca(testo: string) {
    if (richiesta.current) return
    const parola = pulisciParola(testo)
    if (!parola) {
      setErrore(TESTI.parolaVuota)
      campo.current?.focus()
      return
    }
    const ctrl = new AbortController()
    const ai = new AbortController()
    richiesta.current = ctrl
    richiestaAI.current = ai
    setErrore("")
    setValore(parola)
    setLento(false)
    setConAI(true)
    setCarico("Cerco tre direzioni…")
    try {
      try {
        const dati = await chiediMoodboard(parola, {}, AbortSignal.any([ctrl.signal, ai.signal]))
        if (ctrl.signal.aborted) return
        ai.signal.throwIfAborted()
        modifica((s) => ({
          ...s, parola, ric: null, direzioniAI: dati.direzioni.map(direzioneUnsplash),
          giro: 0, scelta: null, aperta: null,
        }))
      } catch {
        if (ctrl.signal.aborted) return
        setConAI(false)
        setCarico(TESTI.caricoCatalogo)
        const ric = riconosci(await caricaCat(), parola)
        if (ctrl.signal.aborted) return
        modifica((s) => s.parola === parola && s.ric && !s.aperta ? s : ({
          ...s, parola, ric, direzioniAI: [], giro: 0, scelta: null, aperta: null,
        }))
      }
      vai("/direzione")
    } catch {
      if (!ctrl.signal.aborted) setErrore(TESTI.catalogoNonCarica)
    } finally {
      richiesta.current = null
      if (!ctrl.signal.aborted) {
        setCarico("")
        setConAI(false)
      }
    }
  }

  function invia(e: FormEvent) {
    e.preventDefault()
    void cerca(valore)
  }

  const usaCatalogo = useCallback(() => {
    richiestaAI.current?.abort()
    // il pulsante sparisce: il focus resta nel modulo
    campo.current?.focus()
  }, [])

  const inCorso = stato.tavola
  const conSalvate = salvate.length > 0 || !!inCorso

  const voce = (t: Tavola) => (
    <li key={t.chiave} className="min-w-0">
      <Link
        to={{ pathname: "/moodboard", search: query }}
        state={{ cronologia: t.chiave }}
        aria-label={`${t.parola}, ${t.dir}`}
        title={`${t.parola}, ${t.dir}`}
        className="flex min-h-6 flex-col hover:underline"
      >
        <span className="block aspect-video border-2 border-nero">
          <Miniatura cat={cat} tavola={t} composizione={t.composizione} className="size-full" />
        </span>
        <span className="line-clamp-2 text-base leading-tight wrap-anywhere">{t.parola}</span>
      </Link>
    </li>
  )

  return (
    <section aria-labelledby="t1" className="home">
      <Manifesto testo={valore.trim() || "moodset"} attesa={!!carico} className="home-scena" />
      <div className="home-piede" data-salvate={conSalvate || undefined}>
        <div className="home-marca gap-2">
          <h1 id="t1" ref={h1} tabIndex={-1} className="text-[48px] whitespace-nowrap xl:text-[64px]">
            Moodset
          </h1>
          <p className="max-w-[24em] text-balance xl:text-[24px] xl:leading-[1.33]">{TESTI.introDopo}</p>
        </div>

        <form noValidate onSubmit={invia} className="home-form gap-1">
          <Label htmlFor="parola" className="text-base font-bold">Parola o emozione</Label>
          <div className="flex items-stretch">
            <Input
              ref={campo}
              id="parola"
              type="text"
              maxLength={40}
              autoComplete="off"
              spellCheck={false}
              value={valore}
              onChange={(e) => {
                setValore(e.target.value)
                setErrore("")
              }}
              aria-describedby="errore-parola"
              aria-invalid={errore ? true : undefined}
              className="min-h-8 flex-1 border-r-0 text-[24px]"
            />
            {/* aria-disabled e non disabled: chi ha appena premuto Invio non perde il focus */}
            <Button
              type="submit"
              aria-disabled={!!carico}
              className="min-h-8 text-[24px] sm:px-[40px]"
            >
              Cerca
            </Button>
          </div>
          <Errore id="errore-parola" testo={errore} />
          {/* esempi e attesa si danno il cambio nello stesso spazio: campo e pulsante non si muovono */}
          <div className={cn("flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1", !errore && "mt-1")}>
            <Caricamento testo={carico && lento && conAI ? "Ci vuole ancora un momento…" : carico} />
            {carico && lento && conAI && (
              <Button type="button" variant="secondary" size="md" onClick={usaCatalogo}>
                Usa il catalogo
              </Button>
            )}
            {!carico && (
              <div role="group" aria-labelledby="et-esempi" className="flex flex-wrap items-center gap-1">
                <span id="et-esempi" className="mr-1 text-base">Esempi</span>
                {TESTI.esempi.map((e) => (
                  <Button
                    key={e}
                    type="button"
                    variant="secondary"
                    size="md"
                    className="border font-sans font-normal normal-case"
                    onClick={() => {
                      // gli esempi spariscono durante l'attesa: il focus passa al campo
                      campo.current?.focus()
                      void cerca(e)
                    }}
                  >
                    {e}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </form>

        {conSalvate && (
          <div className="home-salvate gap-1">
            {inCorso && (
              <Button asChild variant="secondary" size="md" className="max-w-full justify-start">
                <Link to={{ pathname: "/moodboard", search: query }}>
                  <span className="line-clamp-2 text-left whitespace-normal">Riprendi {inCorso.parola}, {inCorso.dir}</span>
                </Link>
              </Button>
            )}
            {salvate.length > 0 && (
              <section aria-labelledby="titolo-salvate" className="flex flex-col gap-1">
                <div className="flex min-h-6 items-center justify-between gap-2">
                  <h2 id="titolo-salvate" className="text-base">Moodboard salvate</h2>
                  {salvate.length > RECENTI && (
                    <Button type="button" variant="link" size="md" popoverTarget="tutte-salvate">
                      Tutte ({salvate.length})
                    </Button>
                  )}
                </div>
                <ul className="m-0 grid list-none grid-cols-3 gap-1 p-0">{salvate.slice(0, RECENTI).map(voce)}</ul>
              </section>
            )}
          </div>
        )}

        {!essenziale && !ridotto && (
          <button
            type="button"
            onClick={alternaFermo}
            aria-label={fermo ? "Riavvia animazioni" : "Ferma animazioni"}
            title={fermo ? "Riavvia animazioni" : "Ferma animazioni"}
            className="home-ferma grid size-6 cursor-pointer place-items-center hover:bg-nero hover:text-carta"
          >
            {fermo ? (
              <Play className="size-3" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Pause className="size-3" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {salvate.length > RECENTI && (
        <div id="tutte-salvate" popover="auto" aria-label="Tutte le moodboard salvate" role="dialog" className="home-tutte">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl">Moodboard salvate</h2>
            <Button type="button" variant="secondary" size="md" popoverTarget="tutte-salvate" popoverTargetAction="hide">
              Chiudi
            </Button>
          </div>
          <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3">{salvate.map(voce)}</ul>
        </div>
      )}
    </section>
  )
}
