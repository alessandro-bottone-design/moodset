import { useCallback, useState } from "react"
import { AvvisoRiserva } from "@/components/comuni/Messaggi"
import { Tavola } from "@/components/tavola/Tavola"
import { rimescola, type Selezione, type Tavola as DatiTavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"
import { useSchermata } from "@/stato/useSchermata"
import { Affina } from "./Affina"
import type { Avvisa, Avviso } from "./avvisi"
import { Barra } from "./Barra"
import { Esito } from "./Esito"
import { Pannello, type Scheda } from "./Pannello"
import { SchedaComposizione } from "./SchedaComposizione"
import { SchedaEsporta, type Condivisione } from "./SchedaEsporta"
import { SchedaPezzo } from "./SchedaPezzo"
import { useRic } from "./useRic"
import { useScorciatoie } from "./useScorciatoie"
import { useScarica } from "./useScarica"

export function Editor({ tavola }: { tavola: DatiTavola }) {
  const { stato, cat, modifica, cambiaTavola, annulla, ripeti, vai } = useMoodset()
  const h1 = useSchermata("Moodboard")
  const [scheda, setScheda] = useState<Scheda>("pezzo")
  const [avviso, setAvviso] = useState<Avviso | null>(null)
  const [condivisione, setCondivisione] = useState<Condivisione | null>(null)
  const avvisa = useCallback<Avvisa>((testo, altro) => setAvviso({ testo, ...altro }), [])
  const { inCorso, scarica } = useScarica(avvisa)
  const { sel, passato, futuro, direzioniAI } = stato
  const ric = useRic(tavola)
  const haDirezioni = tavola.parola === stato.parola && (!!stato.ric || direzioniAI.length > 0)

  const indietro = useCallback(() => {
    if (!passato.length) return
    annulla()
    avvisa("Modifica annullata.")
  }, [passato.length, annulla, avvisa])
  const avanti = useCallback(() => {
    if (!futuro.length) return
    ripeti()
    avvisa("Modifica ripristinata.")
  }, [futuro.length, ripeti, avvisa])
  useScorciatoie(indietro, avanti)

  function seleziona(s: Selezione) {
    modifica((x) => ({ ...x, sel: s }))
    setScheda("pezzo")
    setAvviso(null)
  }

  function mescola() {
    const r = rimescola(cat, ric, tavola)
    cambiaTavola(() => r.tavola)
    avvisa(r.esito)
  }

  return (
    <section
      aria-label="Editor della moodboard"
      className="flex min-w-0 flex-col pb-8 [&_*]:scroll-mb-12 [@media(max-height:479px)]:[&_*]:scroll-mb-[176px] lg:grid lg:grid-cols-[minmax(0,1fr)_384px] lg:grid-rows-[auto_minmax(0,1fr)] lg:[@media(min-height:720px)]:h-dvh lg:[@media(min-height:720px)]:pb-0"
    >
      <Barra
        h1={h1}
        parola={tavola.parola}
        direzione={tavola.dir}
        puoAnnullare={passato.length > 0}
        puoRipetere={futuro.length > 0}
        inCorso={inCorso}
        onAnnulla={indietro}
        onRipeti={avanti}
        onRimescola={mescola}
        onCambiaDirezione={haDirezioni ? () => vai("/direzione") : undefined}
        onNuovaParola={() => vai("/", { nuova: true })}
        onScarica={() => void scarica()}
      />
      <div className="flex min-h-0 min-w-0 flex-col bg-carta-2">
        <div className="flex min-h-0 flex-1 flex-col gap-1 p-1 md:p-2">
          {!tavola.unsplash ? (
            <AvvisoRiserva id="avviso-riserva" parola={tavola.parola} libera={ric?.tipo === "libera"} />
          ) : (
            <div id="avviso-riserva" hidden />
          )}
          {/* dove c'è posto, la tavola è la più grande che sta in larghezza e in altezza */}
          <div className="min-w-0 lg:[@media(min-height:720px)]:flex lg:[@media(min-height:720px)]:min-h-0 lg:[@media(min-height:720px)]:flex-1 lg:[@media(min-height:720px)]:items-center lg:[@media(min-height:720px)]:justify-center lg:[@media(min-height:720px)]:[container-type:size]">
            <div className="w-full lg:[@media(min-height:720px)]:w-[min(100cqw,calc(100cqh*16/9))]">
              <Tavola cat={cat} tavola={tavola} sel={sel} onSeleziona={seleziona} />
            </div>
          </div>
        </div>
        <Esito avviso={avviso} chiudi={() => setAvviso(null)} />
      </div>
      <Pannello
        scheda={scheda}
        onScheda={(s) => {
          setScheda(s)
          // un messaggio con un pulsante (Riprova, Prova Diagonale) aspetta una risposta
          setAvviso((a) => (a?.azione ? a : null))
        }}
        perche={scheda === "pezzo" ? tavola.unsplash?.perche : undefined}
        affina={<Affina tavola={tavola} avvisa={avvisa} />}
        contenuti={{
          pezzo: <SchedaPezzo tavola={tavola} sel={sel} onSeleziona={seleziona} avvisa={avvisa} />,
          composizione: <SchedaComposizione tavola={tavola} avvisa={avvisa} />,
          esporta: (
            <SchedaEsporta
              tavola={tavola}
              avvisa={avvisa}
              condivisione={condivisione}
              onCondivisione={setCondivisione}
            />
          ),
        }}
      />
      {/* spazio per il messaggio fisso in fondo: non deve coprire «Affina» */}
      {avviso && <div aria-hidden="true" className="h-12 lg:col-span-full lg:[@media(min-height:720px)]:hidden" />}
    </section>
  )
}
