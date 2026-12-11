import { CircleAlert } from "lucide-react"
import { cn } from "@/lib/utils"

/** Errore: regione role="alert" sempre presente, si vede solo con un testo. L'icona si aggiunge al testo. */
export function Errore({ id, testo, className }: { id?: string; testo: string; className?: string }) {
  return (
    <div id={id} role="alert" className={cn("empty:hidden", className)}>
      {testo ? (
        <p className="flex items-start gap-1 font-bold">
          <CircleAlert className="mt-1 size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{testo}</span>
        </p>
      ) : null}
    </div>
  )
}

/** Stato: regione role="status" per annunci non urgenti. */
export function Stato({ id, testo, className }: { id?: string; testo: string; className?: string }) {
  return (
    <div id={id} role="status" className={cn("empty:hidden", className)}>
      {testo ? <p>{testo}</p> : null}
    </div>
  )
}
