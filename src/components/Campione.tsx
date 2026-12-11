import type { Colore } from "@/lib/palette"

/** Un colore con il suo codice e il suo nome. */
export function Campione({ colore }: { colore: Colore }) {
  return (
    <li className="flex items-center gap-1 text-base [overflow-wrap:anywhere]">
      <span aria-hidden="true" className="h-2 w-3 flex-none border-2 border-nero" style={{ background: colore.hex }} />
      <span>
        {colore.hex} {colore.nome}
      </span>
    </li>
  )
}
