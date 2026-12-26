import { useMemo } from "react"
import { riconosci } from "@/lib/direzioni/ricerca"
import type { Tavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"

/** I temi della parola della tavola: dopo «Riprendi» l'ultima ricerca può essere di un'altra parola. */
export function useRic(tavola: Tavola) {
  const { stato, cat } = useMoodset()
  // anche a parola uguale può mancare: dopo «Altre 3» con l'AI la ricerca nel catalogo è azzerata
  const pronto = tavola.parola === stato.parola ? stato.ric : null
  const suo = useMemo(
    () => (!pronto && !tavola.unsplash && cat ? riconosci(cat, tavola.parola) : null),
    [pronto, tavola.unsplash, tavola.parola, cat],
  )
  return pronto ?? suo
}
