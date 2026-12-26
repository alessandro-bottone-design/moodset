import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Navigate } from "react-router"
import { ArrowLeft, ArrowRight, Shuffle } from "lucide-react"
import { Caricamento } from "@/components/comuni/Caricamento"
import { CartaDirezione } from "@/components/direzione/CartaDirezione"
import { Forma } from "@/components/comuni/Forma"
import { AvvisoRiserva, Errore, Stato } from "@/components/comuni/Messaggi"
import { Button } from "@/components/ui/button"
import { TESTI } from "@/data/testi"
import { chiediMoodboard } from "@/lib/direzioni/ai"
import { direzioni, direzioneUnsplash, GIRI } from "@/lib/direzioni/direzioni"
import { riconosci } from "@/lib/direzioni/ricerca"
import { nuovaTavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"
import { useSchermata } from "@/stato/useSchermata"

/** Dopo questi millisecondi di attesa si può passare al catalogo. */
const PAZIENZA = 6000

export default function Direzione() {
  const { stato, cat, caricaCat, modifica, apriTavola, vai, cerca } = useMoodset()
  const h1 = useSchermata("Direzione")
  const [errore, setErrore] = useState("")
  const [annuncio, setAnnuncio] = useState("")
  const [attesa, setAttesa] = useState<"" | "ai" | "lenta" | "catalogo">("")
  const richiesta = useRef<AbortController | null>(null)
  /** interrompe solo l'AI: poi si passa al catalogo */
  const salta = useRef<AbortController | null>(null)
  const bottoneSalta = useRef<HTMLButtonElement>(null)
  const bottoneAltre = useRef<HTMLButtonElement>(null)
  useEffect(() => () => richiesta.current?.abort(), [])
  const { ric, giro, scelta, parola, direzioniAI } = stato
  const elenco = useMemo(
    () => (cat && ric ? direzioni(cat, ric, giro % GIRI) : direzioniAI),
    [cat, ric, giro, direzioniAI],
  )

  // Impianto monta le schermate solo quando `pronto` è vero: qui l'elenco vuoto è davvero vuoto
  if (!elenco.length) return <Navigate to={{ pathname: "/", search: cerca }} replace />

  const libera = ric?.tipo === "libera"
  const carico = attesa !== ""
  const riconosciute = ric?.parziale && !libera ? `Ho riconosciuto: ${ric.chiavi.join(", ")}.` : ""

  function scegli(i: number) {
    modifica((s) => ({ ...s, scelta: i }))
    setErrore("")
    setAnnuncio(`Hai scelto ${elenco[i].nome}.`)
  }

  /** «Usa il catalogo» sta per sparire: il focus non deve andare perso. */
  function tieniFocus() {
    if (document.activeElement === bottoneSalta.current) bottoneAltre.current?.focus()
  }

  async function altre() {
    if (richiesta.current) return
    const ctrl = new AbortController()
    richiesta.current = ctrl
    salta.current = new AbortController()
    const prossimo = giro + 1
    setAttesa("ai")
    setErrore("")
    setAnnuncio("")
    const lenta = window.setTimeout(() => setAttesa("lenta"), PAZIENZA)
    try {
      try {
        const dati = await chiediMoodboard(
          parola,
          { giro: prossimo, giaViste: elenco.map((d) => d.nome) },
          AbortSignal.any([ctrl.signal, salta.current.signal]),
        )
        if (ctrl.signal.aborted) return
        modifica((s) => ({
          ...s, giro: prossimo, ric: null, direzioniAI: dati.direzioni.map(direzioneUnsplash), scelta: null,
        }))
        setAnnuncio("Ecco altre 3 direzioni: " + dati.direzioni.map((d) => d.nome).join(", ") + ".")
      } catch {
        window.clearTimeout(lenta)
        if (ctrl.signal.aborted) return
        tieniFocus()
        setAttesa("catalogo")
        const catalogo = cat ?? await caricaCat()
        if (ctrl.signal.aborted) return
        const riconosciuta = ric ?? riconosci(catalogo, parola)
        const riserva = direzioni(catalogo, riconosciuta, prossimo % GIRI)
        modifica((s) => ({ ...s, giro: prossimo, ric: riconosciuta, direzioniAI: [], scelta: null }))
        setAnnuncio("Ecco altre 3 direzioni di riserva: " + riserva.map((d) => d.nome).join(", ") + ".")
      }
    } catch {
      if (!ctrl.signal.aborted) setErrore(TESTI.catalogoNonCarica)
    } finally {
      window.clearTimeout(lenta)
      richiesta.current = null
      if (!ctrl.signal.aborted) {
        tieniFocus()
        setAttesa("")
      }
    }
  }

  function crea() {
    if (carico) return
    if (scelta === null) {
      setErrore(TESTI.sceltaMancante)
      document.querySelector<HTMLInputElement>('input[name="direzione"]')?.focus()
      return
    }
    const tavola = nuovaTavola(parola, elenco[scelta])
    // stessa chiave: si riprende il lavoro già fatto
    if ((stato.tavola?.origine ?? stato.tavola?.chiave) !== tavola.chiave) apriTavola(tavola, { aperta: null })
    vai("/moodboard")
  }

  return (
    <section
      aria-labelledby="t2"
      className="flex flex-1 flex-col [@media(min-width:1280px)_and_(min-height:720px)]:h-dvh"
    >
      <div className="flex shrink-0 flex-wrap border-b-8 border-nero lg:h-12 lg:flex-nowrap">
        <div aria-hidden="true" className="hidden w-12 shrink-0 lg:block">
          <Forma tipo="quarto" sfondo="carta" segno="rosso" />
        </div>
        {/* una parola lunga si prende lo spazio della freccia */}
        {parola.length <= 20 && (
          <div aria-hidden="true" className="hidden w-[192px] shrink-0 xl:block">
            <Forma tipo="freccia" sfondo="rosso" segno="carta" />
          </div>
        )}
        <h1
          id="t2"
          ref={h1}
          tabIndex={-1}
          aria-describedby="parola2 avvisi"
          className="flex basis-full items-center px-2 py-2 text-4xl focus-visible:-outline-offset-4 lg:flex-[1_0_auto] lg:px-3 lg:py-0 lg:whitespace-nowrap xl:text-5xl"
        >
          Scegli la direzione
        </h1>
        <div
          id="parola2"
          className="@container flex min-w-0 basis-full items-center bg-nero px-2 py-1 text-carta lg:flex-[0_1_var(--larg-parola)] lg:px-4 lg:py-0"
          style={{ "--larg-parola": `${parola.length * 34 + 64}px` } as CSSProperties}
        >
          <span className="sr-only">La tua parola: </span>
          <span
            title={parola}
            className="w-full text-center font-display leading-tight font-bold uppercase wrap-anywhere lg:truncate"
            // si restringe con la lunghezza, per restare su una riga
            style={{ fontSize: `clamp(1rem, ${170 / Math.max(1, parola.length)}cqw, 3rem)` }}
          >
            {parola}
          </span>
        </div>
        <div aria-hidden="true" className="hidden w-12 shrink-0 lg:block">
          <Forma tipo="cerchi" sfondo="carta" segno="nero" />
        </div>
      </div>

      <div id="avvisi" className={ric ? "flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b-8 border-nero px-2 py-1" : "hidden"}>
        {ric && <AvvisoRiserva id="avviso2" parola={parola} libera={libera} />}
        {riconosciute && <p className="text-base font-bold">{riconosciute}</p>}
      </div>

      {/* un fieldset in colonna flex non passa l'altezza alle righe: a schermo intero riempie questo riquadro */}
      <div className="relative min-h-0 flex-1">
        <fieldset
          disabled={carico}
          aria-describedby="errore-direzione"
          className="m-0 grid min-w-0 gap-1 border-0 bg-nero p-0 lg:grid-cols-3 lg:grid-rows-[auto_minmax(0,1fr)_auto_auto] lg:gap-y-0 [@media(min-width:1280px)_and_(min-height:720px)]:absolute [@media(min-width:1280px)_and_(min-height:720px)]:inset-0 [@media(min-width:1280px)_and_(min-height:720px)]:size-full"
        >
          <legend className="sr-only">Direzioni per «{parola}»</legend>
          {elenco.map((dir, i) => (
            <CartaDirezione
              key={`${giro}-${i}`}
              cat={cat}
              dir={dir}
              indice={i}
              scelta={scelta === i}
              attesa={carico}
              onScegli={() => scegli(i)}
            />
          ))}
        </fieldset>
      </div>

      <div className="z-10 flex flex-wrap items-center gap-x-2 gap-y-1 border-t-8 border-nero bg-carta p-2 [@media(min-height:480px)]:sticky [@media(min-height:480px)]:bottom-0">
        <Button type="button" variant="secondary" className="flex-1 md:min-h-[56px] md:flex-none" onClick={() => vai("/")}>
          <ArrowLeft className="size-3" strokeWidth={1.5} aria-hidden="true" />
          Indietro
        </Button>
        <Button
          ref={bottoneAltre}
          type="button"
          variant="secondary"
          className="flex-1 md:min-h-[56px] md:flex-none"
          aria-disabled={carico}
          onClick={() => void altre()}
        >
          <Shuffle className="size-3" strokeWidth={1.5} aria-hidden="true" />
          Altre 3
        </Button>
        <div className="flex min-w-0 basis-full flex-wrap items-center gap-2 text-base md:flex-1 md:basis-0">
          <Errore id="errore-direzione" testo={errore} />
          <Caricamento testo={carico ? "Cerco altre tre direzioni…" : ""} />
          {attesa === "lenta" && (
            <Button
              ref={bottoneSalta}
              type="button"
              variant="secondary"
              size="md"
              onClick={() => {
                tieniFocus()
                salta.current?.abort()
              }}
            >
              Usa il catalogo
            </Button>
          )}
        </div>
        <Stato testo={annuncio} className="sr-only" />
        <Button
          type="button"
          className="w-full justify-between text-2xl md:min-h-[56px] md:w-auto md:min-w-[360px]"
          aria-disabled={carico}
          onClick={crea}
        >
          Crea moodboard
          <ArrowRight className="size-3" strokeWidth={1.5} aria-hidden="true" />
        </Button>
      </div>
    </section>
  )
}
