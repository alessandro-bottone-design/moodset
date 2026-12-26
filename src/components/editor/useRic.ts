import { useMemo } from "react"
import { riconosci } from "@/lib/ricerca"
import type { Tavola } from "@/lib/tavola"
import { useMoodset } from "@/stato/contesto"

/** I temi della parola della tavola: dopo «Riprendi» l'ultima ricerca può essere di un'altra parola. */
export function useRic(tavola: Tavola) {
  const { stato, cat } = useMoodset()
  const stessa = tavola.parola === stato.parola
  const suo = useMemo(
    () => (!stessa && !tavola.unsplash && cat ? riconosci(cat, tavola.parola) : null),
    [stessa, tavola.unsplash, tavola.parola, cat],
  )
  return stessa ? stato.ric : suo
}
