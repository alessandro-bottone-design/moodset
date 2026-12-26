import { Lock, LockOpen, Replace } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cambiaPezzo, conBlocco, elementoDi, type Selezione, type Tavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"
import type { Avvisa } from "./avvisi"
import { useRic } from "./useRic"

/** Cambia e Blocca/Sblocca: uguali per immagini e colori. */
export function ComandiPezzo({ tavola, sel, avvisa }: { tavola: Tavola; sel: Selezione; avvisa: Avvisa }) {
  const { cat, cambiaTavola } = useMoodset()
  const ric = useRic(tavola)
  const { bloccato } = elementoDi(tavola, sel)

  function cambia() {
    const r = cambiaPezzo(cat, ric, tavola, sel)
    cambiaTavola(() => r.tavola)
    // il modello scrive i codici in minuscolo, la tavola li mostra maiuscoli
    avvisa(r.esito.replace(/#[0-9a-f]{6}/i, (h) => h.toUpperCase()))
  }

  function blocca() {
    cambiaTavola((t) => conBlocco(t, sel))
    avvisa(bloccato ? "Pezzo sbloccato." : "Pezzo bloccato: resta com'è.")
  }

  return (
    <div className="grid grid-cols-2 gap-1">
      <Button type="button" variant="secondary" size="md" aria-disabled={bloccato} onClick={cambia}>
        <Replace className="size-3" strokeWidth={1.5} aria-hidden="true" />
        Cambia
      </Button>
      <Button type="button" variant="secondary" size="md" onClick={blocca}>
        {bloccato ? (
          <Lock className="size-3" strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <LockOpen className="size-3" strokeWidth={1.5} aria-hidden="true" />
        )}
        {bloccato ? "Sblocca" : "Blocca"}
      </Button>
    </div>
  )
}
