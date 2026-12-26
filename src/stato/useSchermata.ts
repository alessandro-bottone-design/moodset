import { useContext, useEffect, useRef } from "react"
import { useReducedMotion } from "motion/react"
import { Contesto } from "./contesto"

let primaSchermata = true

/**
 * A ogni cambio di schermata: titolo della pagina, scorrimento in alto e focus sull'h1
 * (non al primo caricamento, quando il focus resta dov'è).
 */
export function useSchermata(titolo: string) {
  const h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    document.title = `Moodset: ${titolo}`
    const prima = primaSchermata
    queueMicrotask(() => {
      primaSchermata = false
    })
    if (prima) return
    window.scrollTo(0, 0)
    h1.current?.focus({ preventScroll: true })
  }, [titolo])
  return h1
}

/** Vero se le animazioni sono permesse: non in "riduci movimento", non fermate, non nella versione essenziale. */
export function useMovimento() {
  // al telefono non c'è MoodsetProvider: vale solo la scelta del sistema
  const v = useContext(Contesto)
  const ridotto = useReducedMotion()
  return !ridotto && !v?.fermo && !v?.essenziale
}
