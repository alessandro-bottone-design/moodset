import { Forma } from "@/components/Forma"
import { Stato } from "@/components/Messaggi"
import { useMovimento } from "@/stato/useSchermata"

/** Testo di attesa; il modulo accanto gira solo se il movimento è acceso. */
export function Caricamento({ testo }: { testo: string }) {
  const movimento = useMovimento()
  return (
    <div className={testo ? "flex items-center gap-2" : "sr-only"}>
      {testo && (
        <span aria-hidden="true" className={movimento ? "size-3 shrink-0 animate-[spin_1.2s_steps(4)_infinite]" : "size-3 shrink-0"}>
          <Forma tipo="quarto2" sfondo="rosso" segno="nero" />
        </span>
      )}
      <Stato testo={testo} className="text-base font-bold" />
    </div>
  )
}
