import { Outlet } from "react-router"
import { Pause, Play, Rows3 } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { useMoodset } from "@/stato/contesto"

/** Cornice comune: link per saltare al contenuto, comandi di movimento, area principale. */
export default function Impianto() {
  const { essenziale, alternaEssenziale, fermo, alternaFermo } = useMoodset()
  const ridotto = useReducedMotion()
  return (
    <>
      <a
        href="#principale"
        className="sr-only focus:not-sr-only focus:absolute focus:top-1 focus:left-1 focus:z-50 focus:border-2 focus:border-nero focus:bg-carta focus:px-2 focus:py-1"
      >
        Vai al contenuto
      </a>
      <header className="mx-auto flex w-full max-w-7xl flex-wrap justify-end gap-1 px-2 pt-2 md:px-6">
        <Button type="button" variant="secondary" aria-pressed={essenziale} onClick={alternaEssenziale}>
          <Rows3 className="size-3" strokeWidth={1.5} aria-hidden="true" />
          Versione essenziale
        </Button>
        {!essenziale && !ridotto && (
          <Button type="button" variant="secondary" onClick={alternaFermo}>
            {fermo ? (
              <Play className="size-3" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Pause className="size-3" strokeWidth={1.5} aria-hidden="true" />
            )}
            {fermo ? "Riavvia animazioni" : "Ferma animazioni"}
          </Button>
        )}
      </header>
      <main id="principale" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
    </>
  )
}
