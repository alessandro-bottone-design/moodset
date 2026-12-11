import { useEffect, useRef, useState, type FormEvent } from "react"
import { useLocation } from "react-router"
import { ArrowRight } from "lucide-react"
import { Entra } from "@/components/Entra"
import { Errore, Stato } from "@/components/Messaggi"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { pulisciParola } from "@/lib/ricerca"
import { useMoodset } from "@/stato/contesto"
import { useSchermata } from "@/stato/useSchermata"
import { TESTI } from "@/data/testi"

export default function Parola() {
  const { stato, cat, avvia, caricaCat, vai } = useMoodset()
  const location = useLocation()
  const h1 = useSchermata("Parola")
  const campo = useRef<HTMLInputElement>(null)
  const nuova = (location.state as { nuova?: boolean } | null)?.nuova === true
  const [valore, setValore] = useState(nuova ? "" : stato.parola)
  const [errore, setErrore] = useState("")
  const [carico, setCarico] = useState("")

  // "Nuova parola": il campo è vuoto e ha il focus
  useEffect(() => {
    if (nuova) campo.current?.focus()
  }, [nuova])

  async function cerca(testo: string) {
    const parola = pulisciParola(testo)
    if (!parola) {
      setErrore(TESTI.parolaVuota)
      campo.current?.focus()
      return
    }
    setErrore("")
    setValore(parola)
    try {
      if (!cat) setCarico(TESTI.caricoCatalogo)
      avvia(parola, await caricaCat())
      vai("/direzione")
    } catch {
      setErrore(TESTI.catalogoNonCarica)
    } finally {
      setCarico("")
    }
  }

  function invia(e: FormEvent) {
    e.preventDefault()
    void cerca(valore)
  }

  return (
    <section aria-labelledby="t1" className="mx-auto w-full max-w-7xl px-2 pt-8 pb-12 md:px-6">
      <Entra className="flex max-w-2xl flex-col gap-4">
        <h1 id="t1" ref={h1} tabIndex={-1} className="text-6xl leading-none">
          Moodset
        </h1>
        <p>{stato.ric ? TESTI.introDopo : TESTI.intro}</p>
        <form noValidate onSubmit={invia} className="flex flex-col gap-1">
          <Label htmlFor="parola">Parola o emozione</Label>
          <div className="flex max-w-xl">
            <Input
              ref={campo}
              id="parola"
              type="text"
              maxLength={40}
              autoComplete="off"
              placeholder="Es.: nostalgia"
              value={valore}
              onChange={(e) => setValore(e.target.value)}
              aria-describedby="errore-parola"
              aria-invalid={errore ? true : undefined}
            />
            <Button type="submit" size="default">
              Cerca
              <ArrowRight className="size-3" strokeWidth={1.5} aria-hidden="true" />
            </Button>
          </div>
          <Errore id="errore-parola" testo={errore} />
          <Stato id="carico" testo={errore ? "" : carico} />
        </form>
        <div role="group" aria-labelledby="et-esempi" className="flex flex-wrap items-center gap-2">
          <span id="et-esempi">Oppure prova:</span>
          {TESTI.esempi.map((e) => (
            <Button key={e} type="button" variant="secondary" onClick={() => void cerca(e)}>
              {e}
            </Button>
          ))}
        </div>
      </Entra>
    </section>
  )
}
