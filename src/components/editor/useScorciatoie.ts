import { useEffect } from "react"

const SCRITTURA = "input:not([type=checkbox], [type=radio], [type=color], [type=file]), textarea, select, [contenteditable=true], [role=dialog]"

/** Cmd/Ctrl+Z annulla, con Maiusc (o Ctrl+Y) ripete. Nei campi di testo resta l'annulla del browser. */
export function useScorciatoie(annulla: () => void, ripeti: () => void) {
  useEffect(() => {
    function premi(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return
      if (e.target instanceof Element && e.target.closest(SCRITTURA)) return
      const tasto = e.key.toLowerCase()
      if (tasto !== "z" && !(tasto === "y" && e.ctrlKey)) return
      e.preventDefault()
      if (tasto === "y" || e.shiftKey) ripeti()
      else annulla()
    }
    window.addEventListener("keydown", premi)
    return () => window.removeEventListener("keydown", premi)
  }, [annulla, ripeti])
}
