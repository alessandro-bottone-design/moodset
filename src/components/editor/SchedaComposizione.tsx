import { useEffect } from "react"
import { Check, Lock } from "lucide-react"
import { RadioGroup as Radio } from "radix-ui"
import { Miniatura } from "@/components/tavola/Miniatura"
import { Sblocchi } from "./Sblocchi"
import { Sfida } from "./Sfida"
import { aperta, NOMI_COMPOSIZIONI, ORDINE_COMPOSIZIONI, pngPerAprire, type IdComposizione } from "@/lib/tavola/composizioni"
import { caricaFont, famiglia, FONT_TITOLO, type FontTitolo } from "@/lib/tavola/font"
import type { Tavola } from "@/lib/tavola/tavola"
import { cn } from "@/lib/utils"
import { useMoodset } from "@/stato/contesto"
import type { Avvisa } from "./avvisi"

export function SchedaComposizione({ tavola, avvisa }: { tavola: Tavola; avvisa: Avvisa }) {
  const { stato, cat, cambiaTavola } = useMoodset()
  const scaricati = stato.scaricate.length
  useEffect(() => {
    // ogni nome va scritto nel proprio carattere
    FONT_TITOLO.forEach((f) => void caricaFont(f))
  }, [])

  const spiega = (id: IdComposizione) => {
    const mancano = pngPerAprire(id) - scaricati
    return mancano === 1 ? "Si apre al prossimo PNG" : `Si apre tra ${mancano} PNG`
  }

  function scegli(id: IdComposizione, chiusa: boolean) {
    if (chiusa) {
      avvisa(`${NOMI_COMPOSIZIONI[id]} è chiusa. ${spiega(id)}.`)
      return
    }
    if (id === tavola.composizione) return
    cambiaTavola((t) => ({ ...t, composizione: id }))
    avvisa(`Composizione: ${NOMI_COMPOSIZIONI[id]}.`)
  }

  function scegliFont(v: string) {
    const font = v as FontTitolo
    cambiaTavola((t) => ({ ...t, font }))
    avvisa(`Font del titolo: ${font}.`)
  }

  return (
    <>
      <h2 className="text-2xl">Composizione</h2>
      <Sblocchi />
      <div role="group" aria-label="Composizione" className="grid grid-cols-2 gap-1">
        {ORDINE_COMPOSIZIONI.map((id) => {
          const scelta = tavola.composizione === id
          // una tavola aperta da link tiene la sua composizione anche se qui è chiusa
          const chiusa = !scelta && !aperta(id, scaricati)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={scelta}
              aria-disabled={chiusa || undefined}
              onClick={() => scegli(id, chiusa)}
              className={cn(
                "flex min-w-0 cursor-pointer flex-col gap-1 bg-carta p-1 text-left text-base leading-tight focus-visible:outline-3 focus-visible:outline-offset-2",
                scelta ? "border-4 border-accento" : "border-4 border-carta-2",
                chiusa && "cursor-not-allowed border-dashed border-grigio-2",
              )}
            >
              <Miniatura cat={cat} tavola={tavola} composizione={id} className="w-full" />
              <span className="flex items-center gap-1 font-bold">
                {chiusa && <Lock className="size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />}
                {scelta && <Check className="size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />}
                {NOMI_COMPOSIZIONI[id]}
              </span>
              {chiusa && <span>{spiega(id)}</span>}
            </button>
          )
        })}
      </div>
      <h2 id="titolo-font" className="text-2xl">Font del titolo</h2>
      <Radio.Root aria-labelledby="titolo-font" value={tavola.font} onValueChange={scegliFont} className="grid grid-cols-2 gap-1">
        {FONT_TITOLO.map((f) => (
          <Radio.Item
            key={f}
            value={f}
            className="flex min-h-6 min-w-0 cursor-pointer items-center justify-center gap-1 border-2 border-nero bg-carta px-1 text-base font-bold focus-visible:outline-3 focus-visible:outline-offset-2 data-[state=checked]:bg-nero data-[state=checked]:text-carta"
            style={{ fontFamily: famiglia(f) }}
          >
            <Radio.Indicator>
              <Check className="size-3" strokeWidth={1.5} aria-hidden="true" />
            </Radio.Indicator>
            {f}
          </Radio.Item>
        ))}
      </Radio.Root>
      <Sfida />
    </>
  )
}
