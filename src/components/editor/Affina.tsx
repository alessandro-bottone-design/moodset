import { useEffect, useRef, useState, type FormEvent } from "react"
import { Caricamento } from "@/components/comuni/Caricamento"
import { Errore } from "@/components/comuni/Messaggi"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { chiediMoodboard } from "@/lib/direzioni/ai"
import { direzioneUnsplash } from "@/lib/direzioni/direzioni"
import { conAffinata, direzioneAttuale, type Tavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"
import type { Avvisa } from "./avvisi"

/** «Affina con una frase»: tiene pezzi bloccati e composizione, e si può annullare. */
export function Affina({ tavola, avvisa }: { tavola: Tavola; avvisa: Avvisa }) {
  const { cambiaTavola } = useMoodset()
  const [frase, setFrase] = useState("")
  const [attesa, setAttesa] = useState(false)
  const [errore, setErrore] = useState("")
  const richiesta = useRef<AbortController | null>(null)
  useEffect(() => () => richiesta.current?.abort(), [])

  async function affina(e: FormEvent) {
    e.preventDefault()
    const testo = frase.trim()
    if (attesa) return
    if (!testo) {
      setErrore("Scrivi come vuoi cambiare la moodboard.")
      return
    }
    const ctrl = new AbortController()
    richiesta.current = ctrl
    setAttesa(true)
    setErrore("")
    try {
      const dati = await chiediMoodboard(tavola.parola, { affina: testo, precedente: direzioneAttuale(tavola) }, ctrl.signal)
      if (ctrl.signal.aborted) return
      const dir = direzioneUnsplash(dati.direzioni[0])
      // sulla tavola di adesso: può essere cambiata durante l'attesa
      cambiaTavola((t) => conAffinata(t, dir))
      setFrase("")
      avvisa(`Moodboard affinata: ${dir.nome}.`)
    } catch {
      if (!ctrl.signal.aborted) setErrore("Non riesco ad affinare la moodboard. Riprova tra poco.")
    } finally {
      if (!ctrl.signal.aborted) setAttesa(false)
    }
  }

  return (
    <form onSubmit={(e) => void affina(e)} className="flex flex-col gap-1 border-t-8 border-nero p-2">
      <Label htmlFor="affina" className="text-base font-bold">Affina con una frase</Label>
      <div className="flex items-stretch">
        <Input
          id="affina" value={frase} onChange={(e) => setFrase(e.target.value)}
          placeholder="più calda, meno urbana" maxLength={80} readOnly={attesa}
          className="border-r-0 text-base"
          aria-describedby="errore-affina" aria-invalid={!!errore}
        />
        <Button type="submit" variant="secondary" size="md" aria-disabled={attesa}>Affina</Button>
      </div>
      <Caricamento testo={attesa ? "Affino la moodboard…" : ""} />
      <Errore id="errore-affina" testo={errore} className="text-base" />
    </form>
  )
}
