import { useEffect } from "react"
import { CircleAlert, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Avviso } from "./avvisi"

/**
 * L'unica regione di stato dell'editor, sempre presente. Da 1024 px ha il suo posto fisso sotto
 * la tavola; più stretto compare sopra il pulsante di download senza spostare nulla.
 */
export function Esito({ avviso, chiudi }: { avviso: Avviso | null; chiudi: () => void }) {
  // Esc lo toglie di mezzo senza doverlo raggiungere: su schermi piccoli copre una parte della pagina
  useEffect(() => {
    if (!avviso) return
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector('[role="dialog"]')) return
      if (document.activeElement?.closest(".esito")) document.getElementById("scarica")?.focus()
      chiudi()
    }
    document.addEventListener("keydown", esc)
    return () => document.removeEventListener("keydown", esc)
  }, [avviso, chiudi])

  return (
    <div
      role="status"
      className="esito fixed inset-x-0 bottom-8 z-30 [@media(max-height:479px)]:bottom-0 lg:[@media(min-height:720px)]:static lg:[@media(min-height:720px)]:min-h-8 lg:[@media(min-height:720px)]:shrink-0"
    >
      {avviso && (
        <div className="flex min-h-8 items-center gap-x-2 bg-nero px-2 py-1 text-carta max-md:flex-wrap">
          {/* con un'azione, su schermi stretti il testo ha la riga tutta per sé */}
          <p className={cn("flex min-w-0 flex-1 items-center gap-2 text-base wrap-anywhere", avviso.azione && "max-md:basis-full")}>
            {avviso.errore && <CircleAlert className="size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />}
            {avviso.testo}
          </p>
          {avviso.azione && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="border-carta focus-visible:outline-carta"
              onClick={() => {
                // il pulsante sparisce con il messaggio: il focus va prima su un comando stabile
                document.getElementById("scarica")?.focus()
                avviso.azione?.fai()
              }}
            >
              {avviso.azione.nome}
            </Button>
          )}
          <button
            type="button"
            aria-label="Chiudi il messaggio"
            className="ml-auto grid size-6 shrink-0 cursor-pointer place-items-center focus-visible:outline-carta"
            onClick={() => {
              document.getElementById("scarica")?.focus()
              chiudi()
            }}
          >
            <X className="size-3" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
