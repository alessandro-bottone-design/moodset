import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { elementoDi, type Selezione, type Tavola } from "@/lib/tavola/tavola"
import type { Avvisa } from "./avvisi"
import { PezzoColore } from "./PezzoColore"
import { PezzoImmagine } from "./PezzoImmagine"

export function SchedaPezzo({ tavola, sel, onSeleziona, avvisa }: {
  tavola: Tavola
  sel: Selezione
  onSeleziona: (s: Selezione) => void
  avvisa: Avvisa
}) {
  const colore = sel.tipo === "colore"
  const immagini = tavola.immagini.length
  const totale = immagini + tavola.colori.length
  const { bloccato } = elementoDi(tavola, sel)

  /** Prima le immagini, poi i colori, in giro. Serve dove sulla tavola i pezzi sono troppo piccoli da toccare. */
  function vai(passo: 1 | -1) {
    const n = ((colore ? immagini : 0) + sel.i + passo + totale) % totale
    onSeleziona(n < immagini ? { tipo: "immagine", i: n } : { tipo: "colore", i: n - immagini })
  }

  return (
    <>
      <div className="flex items-center justify-between gap-1">
        <h2 aria-live="polite" className="min-w-0 text-2xl">
          {colore ? "Colore" : "Immagine"} {sel.i + 1} di {colore ? tavola.colori.length : immagini}
          {bloccato && (colore ? ", bloccato" : ", bloccata")}
        </h2>
        <div className="flex shrink-0 gap-1">
          <Button type="button" variant="secondary" size="md" className="w-6 px-0" aria-label="Pezzo precedente" title="Pezzo precedente" onClick={() => vai(-1)}>
            <ChevronLeft className="size-3" strokeWidth={1.5} aria-hidden="true" />
          </Button>
          <Button type="button" variant="secondary" size="md" className="w-6 px-0" aria-label="Pezzo successivo" title="Pezzo successivo" onClick={() => vai(1)}>
            <ChevronRight className="size-3" strokeWidth={1.5} aria-hidden="true" />
          </Button>
        </div>
      </div>
      {colore ? (
        <PezzoColore key={sel.i} tavola={tavola} i={sel.i} avvisa={avvisa} />
      ) : (
        <PezzoImmagine key={sel.i} tavola={tavola} i={sel.i} avvisa={avvisa} />
      )}
    </>
  )
}
