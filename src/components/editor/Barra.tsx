import { Download, Redo2, Shuffle, Undo2 } from "lucide-react"
import type { RefObject } from "react"
import { Forma } from "@/components/comuni/Forma"
import { Button } from "@/components/ui/button"

/** Barra in alto: titolo, storia, comandi sulla tavola e download. Più stretta di 1024 px va a capo. */
export function Barra({
  h1,
  parola,
  direzione,
  puoAnnullare,
  puoRipetere,
  inCorso,
  onAnnulla,
  onRipeti,
  onRimescola,
  onCambiaDirezione,
  onNuovaParola,
  onScarica,
}: {
  h1: RefObject<HTMLHeadingElement | null>
  parola: string
  direzione: string
  puoAnnullare: boolean
  puoRipetere: boolean
  inCorso: boolean
  onAnnulla: () => void
  onRipeti: () => void
  onRimescola: () => void
  /** assente quando non ci sono direzioni a cui tornare */
  onCambiaDirezione?: () => void
  onNuovaParola: () => void
  onScarica: () => void
}) {
  return (
    <header className="flex min-w-0 flex-wrap items-center gap-1 border-b-8 border-nero lg:col-span-2 lg:flex-nowrap">
      <div aria-hidden="true" className="size-8 shrink-0 lg:max-xl:hidden">
        <Forma tipo="quarto" sfondo="rosso" segno="carta" />
      </div>
      <h1
        ref={h1}
        tabIndex={-1}
        aria-describedby="descrizione-tavola avviso-riserva"
        className="-ml-1 lg:max-xl:ml-0 flex min-h-8 min-w-0 flex-1 items-center bg-nero px-2 text-2xl text-carta lg:mr-auto lg:flex-none lg:shrink xl:px-4 xl:text-3xl"
      >
        <span className="sr-only">La tua moodboard</span>
        <span aria-hidden="true" className="flex min-w-0 flex-col">
          <span className="truncate leading-none">{parola}</span>
          <span className="truncate font-sans text-base leading-tight font-normal normal-case">{direzione}</span>
        </span>
      </h1>
      <p id="descrizione-tavola" className="sr-only">
        Parola «{parola}», direzione {direzione}.
      </p>
      <div className="flex w-full flex-wrap items-center gap-1 p-1 max-lg:*:flex-auto max-lg:*:px-1 lg:ml-auto lg:w-auto lg:shrink-0 lg:flex-nowrap lg:p-0">
        <Button
          type="button" variant="secondary" size="md" className="w-6 px-0"
          aria-label="Annulla" title="Annulla" aria-keyshortcuts="Meta+Z Control+Z"
          aria-disabled={!puoAnnullare} onClick={onAnnulla}
        >
          <Undo2 className="size-3" strokeWidth={1.5} aria-hidden="true" />
        </Button>
        <Button
          type="button" variant="secondary" size="md" className="w-6 px-0"
          aria-label="Ripeti" title="Ripeti" aria-keyshortcuts="Meta+Shift+Z Control+Shift+Z Control+Y"
          aria-disabled={!puoRipetere} onClick={onRipeti}
        >
          <Redo2 className="size-3" strokeWidth={1.5} aria-hidden="true" />
        </Button>
        <Button type="button" variant="secondary" size="md" onClick={onRimescola}>
          <Shuffle className="size-3" strokeWidth={1.5} aria-hidden="true" />
          Rimescola
        </Button>
        {onCambiaDirezione && (
          <Button type="button" variant="secondary" size="md" onClick={onCambiaDirezione}>
            Cambia direzione
          </Button>
        )}
        <Button type="button" variant="secondary" size="md" onClick={onNuovaParola}>
          Nuova parola
        </Button>
      </div>
      {/* dove la pagina scorre, il download resta agganciato in fondo; con pochissima altezza (zoom 400%) sta nella barra */}
      <Button
        id="scarica"
        type="button"
        aria-disabled={inCorso}
        onClick={onScarica}
        className="fixed inset-x-0 bottom-0 z-30 min-h-8 px-4 [@media(max-height:479px)]:static [@media(max-height:479px)]:w-full lg:[@media(min-height:720px)]:static lg:[@media(min-height:720px)]:ml-1 lg:[@media(min-height:720px)]:self-stretch"
      >
        <Download className="size-3" strokeWidth={1.5} aria-hidden="true" />
        Scarica PNG
      </Button>
    </header>
  )
}
