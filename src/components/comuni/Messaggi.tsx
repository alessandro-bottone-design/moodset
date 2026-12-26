import { CircleAlert, Info } from "lucide-react"
import { TESTI } from "@/data/testi"
import { cn } from "@/lib/utils"

/** Errore: regione role="alert" sempre presente, si vede solo con un testo (`sr-only` e non `hidden`: una regione nascosta non annuncia). L'icona si aggiunge al testo. */
export function Errore({ id, testo, className }: { id?: string; testo: string; className?: string }) {
  return (
    <div id={id} role="alert" className={cn("empty:sr-only", className)}>
      {testo ? (
        <p className="flex w-fit items-start gap-1 bg-nero px-2 text-base font-bold text-carta">
          <CircleAlert className="size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{testo}</span>
        </p>
      ) : null}
    </div>
  )
}

/** Stato: regione role="status" per annunci non urgenti. */
export function Stato({ id, testo, className }: { id?: string; testo: string; className?: string }) {
  return (
    <div id={id} role="status" className={cn("empty:sr-only", className)}>
      {testo ? <p>{testo}</p> : null}
    </div>
  )
}

export function AvvisoRiserva({ id, parola, libera }: { id: string; parola: string; libera: boolean }) {
  return (
    <p id={id} className="m-0 flex items-center gap-1 text-base">
      <Info className="size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span className="min-w-0">{libera ? TESTI.avvisoLibera(parola) : "Foto di riserva dal catalogo Wikimedia."}</span>
    </p>
  )
}
