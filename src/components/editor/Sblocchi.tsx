import { aperta, ORDINE_COMPOSIZIONI } from "@/lib/tavola/composizioni"
import { useMoodset } from "@/stato/contesto"

/** Quante composizioni sono aperte: ogni PNG diverso ne apre un'altra. */
export function Sblocchi() {
  const scaricati = useMoodset().stato.scaricate.length
  const aperte = ORDINE_COMPOSIZIONI.filter((id) => aperta(id, scaricati)).length
  const totale = ORDINE_COMPOSIZIONI.length
  return (
    <p className="text-base">
      Aperte {aperte} di {totale}.{aperte < totale && " Ogni PNG diverso ne apre un'altra."}
    </p>
  )
}
