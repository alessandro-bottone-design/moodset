import { useSyncExternalStore } from "react"

const TOCCO = "(pointer: coarse) and (hover: none)"

// Il lato corto dello schermo, non della finestra: la tastiera aperta su un tablet la accorcia.
const eTelefono = () => matchMedia(TOCCO).matches && Math.min(screen.width, screen.height) < 600

function ascolta(avvisa: () => void) {
  const tocco = matchMedia(TOCCO)
  tocco.addEventListener("change", avvisa)
  // rotazione, o pieghevole che si apre
  window.addEventListener("resize", avvisa)
  return () => {
    tocco.removeEventListener("change", avvisa)
    window.removeEventListener("resize", avvisa)
  }
}

/** Vero solo su un telefono: un computer ingrandito al 400% e un tablet restano fuori. */
export const useTelefono = () => useSyncExternalStore(ascolta, eTelefono)
