import { useEffect, useState } from "react"
import { Link } from "react-router"
import { Caricamento } from "@/components/comuni/Caricamento"
import { Forma } from "@/components/comuni/Forma"
import { Errore } from "@/components/comuni/Messaggi"
import { Button } from "@/components/ui/button"
import { tavolaNelCatalogo } from "@/lib/salvataggio/condividi"
import { urlFotoMia } from "@/lib/salvataggio/foto-mie"
import { riconosci } from "@/lib/direzioni/ricerca"
import type { Tavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"
import { useSchermata } from "@/stato/useSchermata"

/** Le foto personali sparite dal browser diventano campi del loro colore. */
async function senzaFotoPerse(t: Tavola): Promise<Tavola> {
  const immagini = await Promise.all(t.immagini.map(async (m) =>
    m.tipo === "mia" && !(await urlFotoMia(m.id))
      ? { tipo: "vuota" as const, colore: m.colore, bloccato: m.bloccato }
      : m,
  ))
  return { ...t, immagini }
}

/** Passaggio tra un link (o una voce salvata) e l'editor: prepara catalogo e foto, poi apre la tavola. */
export function ApriTavola({ voce, riferimento }: { voce: Tavola | null; riferimento: string }) {
  const { caricaCat, apriTavola, cerca } = useMoodset()
  const h1 = useSchermata("Apri moodboard")
  const [errore, setErrore] = useState("")

  useEffect(() => {
    if (!voce) return
    const tavola = voce
    let attiva = true
    async function apri() {
      try {
        // il catalogo serve per le sue foto, per i disegni e per proporre alternative fuori da Unsplash
        const serve = !tavola.unsplash || tavola.immagini.some((m) => m.tipo === "foto" || m.tipo === "disegno")
        const cat = serve ? await caricaCat() : null
        if (cat && !tavolaNelCatalogo(cat, tavola)) {
          if (attiva) setErrore("Alcune foto di questa moodboard non sono più nel catalogo.")
          return
        }
        const pronta = await senzaFotoPerse(tavola)
        if (!attiva) return
        apriTavola(pronta, {
          parola: pronta.parola, aperta: riferimento, scelta: null, giro: 0, direzioniAI: [],
          ric: cat ? riconosci(cat, pronta.parola) : null,
        })
      } catch {
        if (attiva) setErrore("Non riesco ad aprire la moodboard. Controlla la connessione e ricarica la pagina.")
      }
    }
    void apri()
    return () => { attiva = false }
  }, [apriTavola, caricaCat, riferimento, voce])

  const messaggio = voce ? errore : "Il link è incompleto o rovinato, oppure la moodboard non è più salvata."
  return (
    <section className="flex flex-1 items-center justify-center px-2 py-8">
      <div className="flex w-full max-w-[640px] flex-col border-4 border-nero">
        <div className="flex h-12 border-b-4 border-nero" aria-hidden="true">
          <Forma tipo="quarto" sfondo="rosso" segno="carta" className="w-12 shrink-0" />
          <Forma tipo="righe" sfondo="carta" segno="nero" className="min-w-0 flex-1" />
        </div>
        <div className="flex flex-col items-start gap-3 p-3 md:p-4">
          <h1 ref={h1} tabIndex={-1} className="text-4xl md:text-5xl">{messaggio ? "Moodboard non trovata" : "Apri moodboard"}</h1>
          <Errore testo={messaggio} />
          {messaggio ? (
            <Button asChild>
              <Link to={{ pathname: "/", search: cerca }}>Torna a Moodset</Link>
            </Button>
          ) : <Caricamento testo="Apro la moodboard…" />}
        </div>
      </div>
    </section>
  )
}
