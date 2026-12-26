import { Outlet } from "react-router"
import { Caricamento } from "@/components/Caricamento"
import { Passaggio } from "@/components/Passaggio"
import { TESTI } from "@/data/testi"
import { useMoodset } from "@/stato/contesto"

/** Cornice comune: link per saltare al contenuto, area principale, taglio fra le schermate. */
export default function Impianto() {
  const { pronto } = useMoodset()
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#principale"
        className="sr-only focus:not-sr-only focus:absolute focus:top-1 focus:left-1 focus:z-50 focus:border-2 focus:border-nero focus:bg-carta focus:px-2 focus:py-1"
      >
        Vai al contenuto
      </a>
      <main id="principale" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
        {pronto ? (
          <Outlet />
        ) : (
          <div className="flex flex-1 items-center justify-center p-3">
            <Caricamento testo={TESTI.caricoCatalogo} />
          </div>
        )}
      </main>
      <Passaggio />
    </div>
  )
}
