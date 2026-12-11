import { useMemo, useState } from "react"
import { Navigate } from "react-router"
import { ArrowLeft, ArrowRight, RefreshCw, Info } from "lucide-react"
import { CartaDirezione } from "@/components/CartaDirezione"
import { Entra } from "@/components/Entra"
import { Errore, Stato } from "@/components/Messaggi"
import { Passi } from "@/components/Passi"
import { Button } from "@/components/ui/button"
import { TESTI } from "@/data/testi"
import { direzioni, GIRI } from "@/lib/direzioni"
import { nuovaTavola } from "@/lib/tavola"
import { useMoodset } from "@/stato/contesto"
import { useSchermata } from "@/stato/useSchermata"

export default function Direzione() {
  const { stato, cat, modifica, vai, cerca } = useMoodset()
  const h1 = useSchermata("Direzione")
  const [errore, setErrore] = useState("")
  const [annuncio, setAnnuncio] = useState("")
  const { ric, giro, scelta, parola } = stato
  const elenco = useMemo(() => (cat && ric ? direzioni(cat, ric, giro) : []), [cat, ric, giro])

  if (!ric || !cat) return <Navigate to={{ pathname: "/", search: cerca }} replace />

  const libera = ric.tipo === "libera"

  function scegli(i: number) {
    modifica((s) => ({ ...s, scelta: i }))
    setErrore("")
    setAnnuncio(`Hai scelto ${elenco[i].nome}.`)
  }

  function altre() {
    // dopo cinque giri si torna al primo
    const prossimo = (giro + 1) % GIRI
    modifica((s) => ({ ...s, giro: prossimo, scelta: null }))
    setErrore("")
    setAnnuncio(
      "Ecco altre 3 direzioni: " + direzioni(cat!, ric!, prossimo).map((d) => d.nome).join(", ") + ".",
    )
  }

  function crea() {
    if (scelta === null) {
      setErrore(TESTI.sceltaMancante)
      document.querySelector<HTMLInputElement>('input[name="direzione"]')?.focus()
      return
    }
    const dir = elenco[scelta]
    modifica((s) =>
      s.tavola?.chiave === parola + "/" + dir.nome
        ? s
        : { ...s, tavola: nuovaTavola(parola, dir), sel: { tipo: "colore", i: 0 } },
    )
    vai("/moodboard")
  }

  return (
    <section aria-labelledby="t2" className="mx-auto w-full max-w-7xl px-2 pt-4 pb-12 md:px-6">
      <Entra className="flex flex-col gap-3">
        <h1 id="t2" ref={h1} tabIndex={-1} aria-describedby="testo2 avviso2" className="text-5xl leading-tight">
          Scegli la direzione
        </h1>
        <p id="testo2">
          Tre modi di leggere «{parola}». Potrai cambiare ogni dettaglio.
          {ric.parziale && !libera ? ` Ho riconosciuto: ${ric.chiavi.join(", ")}.` : ""}
        </p>
        <div id="avviso2" className="max-w-3xl empty:hidden">
          {libera && (
            <p className="flex items-start gap-1 border-2 border-nero p-2 text-base">
              <Info className="mt-1 size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>{TESTI.avvisoLibera(parola)}</span>
            </p>
          )}
        </div>
        <fieldset aria-describedby="errore-direzione" className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">Tre direzioni</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-3">
            {elenco.map((dir, i) => (
              <CartaDirezione
                key={`${giro}-${i}`}
                cat={cat}
                dir={dir}
                indice={i}
                scelta={scelta === i}
                onScegli={() => scegli(i)}
              />
            ))}
          </div>
        </fieldset>
        <Errore id="errore-direzione" testo={errore} />
        <Stato testo={annuncio} />
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={crea}>
            Crea moodboard
            <ArrowRight className="size-3" strokeWidth={1.5} aria-hidden="true" />
          </Button>
          <Button type="button" variant="secondary" onClick={altre}>
            <RefreshCw className="size-3" strokeWidth={1.5} aria-hidden="true" />
            Altre 3
          </Button>
          <Button type="button" variant="secondary" onClick={() => vai("/")}>
            <ArrowLeft className="size-3" strokeWidth={1.5} aria-hidden="true" />
            Indietro
          </Button>
        </div>
        <Passi corrente={2} />
      </Entra>
    </section>
  )
}
