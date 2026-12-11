import { useEffect, useRef, useState } from "react"
import { Navigate } from "react-router"
import { ArrowLeft, Check, Download, Info, Replace, RotateCcw, Undo2 } from "lucide-react"
import { motion } from "motion/react"
import { Entra } from "@/components/Entra"
import { Errore, Stato } from "@/components/Messaggi"
import { Passi } from "@/components/Passi"
import { Sblocchi } from "@/components/Sblocchi"
import { Sfida } from "@/components/Sfida"
import { Tavola } from "@/components/Tavola"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { TESTI } from "@/data/testi"
import { creaPNG, nomeFilePNG, scaricaBlob } from "@/lib/esporta-png"
import { caricaFont } from "@/lib/font"
import { cambiaPezzo, conApprovazione, elementoDi, quantiApprovati, type Selezione } from "@/lib/tavola"
import { useMoodset } from "@/stato/contesto"
import { useMovimento, useSchermata } from "@/stato/useSchermata"

const ERRORE_DOWNLOAD = "Non riesco a creare l'immagine. Il lavoro è ancora qui: riprova."

export default function Moodboard() {
  const { stato, cat, modifica, vai, cerca } = useMoodset()
  const h1 = useSchermata("Moodboard")
  const mov = useMovimento()
  const [esito, setEsito] = useState("")
  const [erroreDownload, setErroreDownload] = useState(false)
  const [inCorso, setInCorso] = useState(false)
  const inCorsoRef = useRef(false)
  const [simula, setSimula] = useState(false)
  const { tavola, sel, ric, font, completate, parola } = stato

  useEffect(() => {
    void caricaFont(font)
  }, [font])

  if (!tavola || !ric || !cat) return <Navigate to={{ pathname: "/", search: cerca }} replace />

  const libera = ric.tipo === "libera"
  const attuale = elementoDi(tavola, sel)
  const nomeSel = sel.tipo === "colore" ? "colore" : "immagine"

  const seleziona = (s: Selezione) => {
    modifica((x) => ({ ...x, sel: s }))
    setEsito("")
  }

  function approva() {
    modifica((x) => (x.tavola ? { ...x, tavola: conApprovazione(x.tavola, x.sel) } : x))
    setEsito("")
  }

  function cambia() {
    const r = cambiaPezzo(cat!, ric!, tavola!, sel)
    modifica((x) => ({ ...x, tavola: r.tavola }))
    setEsito(r.esito)
  }

  async function scarica() {
    if (inCorsoRef.current) {
      setEsito("Sto ancora creando l'immagine precedente: un momento.")
      return
    }
    // copia scattata al clic: nome, contenuto e contatore vengono tutti da qui
    const t = tavola!
    const f = font
    inCorsoRef.current = true
    setInCorso(true)
    setErroreDownload(false)
    setEsito("Sto creando l'immagine…")
    try {
      if (simula) {
        setSimula(false)
        throw new Error("errore simulato")
      }
      const blob = await creaPNG(cat!, t, f)
      const nome = nomeFilePNG(t.parola)
      scaricaBlob(blob, nome)
      setEsito(`Scaricata: ${nome} (1920×1080).`)
      modifica((s) =>
        s.scaricate.includes(t.chiave)
          ? s
          : { ...s, scaricate: [...s.scaricate, t.chiave], completate: Math.min(4, s.completate + 1) },
      )
    } catch {
      setEsito("")
      setErroreDownload(true)
    } finally {
      inCorsoRef.current = false
      setInCorso(false)
    }
  }

  return (
    <section aria-labelledby="t3" className="mx-auto w-full max-w-7xl px-2 pt-4 pb-12 md:px-6">
      <Entra className="flex flex-col gap-3">
        <h1 id="t3" ref={h1} tabIndex={-1} aria-describedby="testo3 avviso3" className="text-5xl leading-tight">
          La tua moodboard
        </h1>
        <p id="testo3">
          «{parola}», {tavola.dir}. Seleziona un colore o un'immagine.
        </p>
        <div id="avviso3" className="max-w-3xl empty:hidden">
          {libera && (
            <p className="flex items-start gap-1 border-2 border-nero p-2 text-base">
              <Info className="mt-1 size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>{TESTI.avvisoLibera(parola)}</span>
            </p>
          )}
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-4">
          <div className="flex min-w-0 flex-col gap-2 lg:col-span-3">
            <Tavola cat={cat} tavola={tavola} sel={sel} font={font} onSeleziona={seleziona} />
            <div className="flex flex-wrap gap-2">
              <Button id="scarica" type="button" aria-disabled={inCorso} onClick={() => void scarica()}>
                <Download className="size-3" strokeWidth={1.5} aria-hidden="true" />
                Scarica PNG
              </Button>
              <Button type="button" variant="secondary" onClick={approva}>
                <Check className="size-3" strokeWidth={1.5} aria-hidden="true" />
                {attuale.ok ? "Togli approvazione" : "Approva"}
              </Button>
              <Button type="button" variant="secondary" aria-disabled={attuale.ok} onClick={cambia}>
                <Replace className="size-3" strokeWidth={1.5} aria-hidden="true" />
                Cambia
              </Button>
            </div>
            {inCorso && (
              <div aria-hidden="true" className="h-2 overflow-hidden border-2 border-nero">
                {mov ? (
                  <motion.div
                    className="h-full w-1/3 bg-nero"
                    animate={{ x: ["-100%", "300%"] }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                ) : (
                  <div className="h-full w-full bg-nero" />
                )}
              </div>
            )}
            <p role="status">
              Selezionato: {nomeSel} {sel.i + 1}, {quantiApprovati(tavola)} di 10 approvati
            </p>
            <Stato testo={esito} />
            {erroreDownload && (
              <div className="flex flex-col items-start gap-1">
                <Errore testo={ERRORE_DOWNLOAD} />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    document.getElementById("scarica")?.focus()
                    void scarica()
                  }}
                >
                  <RotateCcw className="size-3" strokeWidth={1.5} aria-hidden="true" />
                  Riprova
                </Button>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="link" onClick={() => vai("/direzione")}>
                <ArrowLeft className="size-3" strokeWidth={1.5} aria-hidden="true" />
                Cambia direzione
              </Button>
              <Button type="button" variant="link" onClick={() => vai("/", { nuova: true })}>
                <Undo2 className="size-3" strokeWidth={1.5} aria-hidden="true" />
                Nuova parola
              </Button>
            </div>
            <div className="flex min-h-6 items-center gap-2 text-base">
              <Checkbox id="simula" checked={simula} onCheckedChange={(v) => setSimula(v === true)} />
              <Label htmlFor="simula" className="min-h-6 flex-1 cursor-pointer text-base">
                Strumento demo: simula un errore di download
              </Label>
            </div>
          </div>
          <aside aria-label="Sblocchi e Sfida del giorno" className="flex flex-col gap-3 border-2 border-nero p-3 text-base">
            <Sblocchi completate={completate} font={font} onFont={(f) => modifica((s) => ({ ...s, font: f }))} />
            <Sfida />
          </aside>
        </div>
        <Passi corrente={3} />
      </Entra>
    </section>
  )
}
