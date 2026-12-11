import { useEffect, useRef, useState } from "react"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { caricaFont, FONT_TITOLO, type FontTitolo } from "@/lib/font"
import { cn } from "@/lib/utils"

const TOTALE = 4

/** Avanzamento verso lo sblocco dei font del titolo (alla 4ª moodboard). */
export function Sblocchi({
  completate,
  font,
  onFont,
}: {
  completate: number
  font: FontTitolo
  onFont: (f: FontTitolo) => void
}) {
  const aperto = completate >= TOTALE
  const [annuncio, setAnnuncio] = useState("")
  const prima = useRef(completate)
  useEffect(() => {
    if (prima.current < TOTALE && completate >= TOTALE) setAnnuncio("Sbloccati nuovi font! Scegli il font del titolo.")
    prima.current = completate
  }, [completate])

  return (
    <div className="flex flex-col gap-2">
      <div aria-hidden="true" className="flex gap-2">
        {Array.from({ length: TOTALE }, (_, i) => (
          <span
            key={i}
            className={cn("size-3 border-2 border-nero", i < completate && "punto-fatto border-accento bg-accento")}
          />
        ))}
      </div>
      <p>
        {completate} di {TOTALE} moodboard
      </p>
      <h2 className="text-2xl leading-tight">{aperto ? "Sbloccati nuovi font!" : "Prossimo sblocco"}</h2>
      <p>{aperto ? "Scegli il font del titolo." : "Nuovi font alla 4ª moodboard."}</p>
      <p role="status" className="sr-only">
        {annuncio}
      </p>
      {aperto && (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-1 p-0 font-bold">Font del titolo</legend>
          <RadioGroup
            value={font}
            onValueChange={(v) => {
              const f = v as FontTitolo
              void caricaFont(f)
              onFont(f)
            }}
            aria-label="Font del titolo"
          >
            {FONT_TITOLO.map((f) => (
              <div key={f} className="flex min-h-6 items-center gap-2">
                <RadioGroupItem id={`font-${f}`} value={f} />
                <Label htmlFor={`font-${f}`} className="min-h-6 flex-1 cursor-pointer">
                  {f}
                  {f === "Archivo" ? " (predefinito)" : ""}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </fieldset>
      )}
    </div>
  )
}
