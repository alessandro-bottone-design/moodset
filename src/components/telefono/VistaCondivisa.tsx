import { useEffect, useMemo, useState } from "react"
import { Forma } from "@/components/comuni/Forma"
import { Tavola } from "@/components/tavola/Tavola"
import { Button } from "@/components/ui/button"
import { caricaCatalogo, type Catalogo } from "@/lib/direzioni/catalogo"
import { leggiLinkTavola, tavolaNelCatalogo } from "@/lib/salvataggio/condividi"
import { caricaFont } from "@/lib/tavola/font"
import { fotoUnsplashTavola } from "@/lib/tavola/tavola"
import { CopiaLink } from "./CopiaLink"

const ROVINATO = "Il link è incompleto o rovinato. Chiedi a chi te l'ha mandato di copiarlo di nuovo."

/** La moodboard di un link, al telefono: si guarda, non si modifica. */
export default function VistaCondivisa({ codice }: { codice: string }) {
  const tavola = useMemo(() => leggiLinkTavola(codice), [codice])
  const serveCatalogo = !!tavola?.immagini.some((m) => m.tipo === "foto")
  const [cat, setCat] = useState<Catalogo | null>(null)
  const [fallito, setFallito] = useState(false)
  const [tentativo, setTentativo] = useState(0)

  useEffect(() => {
    if (tavola) void caricaFont(tavola.font)
    document.title = tavola ? `Moodset: ${tavola.parola}, ${tavola.dir}` : "Moodset: link non valido"
  }, [tavola])

  useEffect(() => {
    if (!serveCatalogo) return
    caricaCatalogo().then(setCat, () => setFallito(true))
  }, [serveCatalogo, tentativo])

  const fuoriCatalogo = !!tavola && !!cat && !tavolaNelCatalogo(cat, tavola)
  const buona = fuoriCatalogo ? null : tavola
  // un credito per autore
  const crediti = buona ? [...new Map(fotoUnsplashTavola(buona).map((f) => [f.linkAutore, f])).values()] : []

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-8 border-b-4 border-nero">
        <p className="m-0 flex flex-1 items-center px-2 font-display text-3xl font-bold uppercase">Moodset</p>
        <div aria-hidden="true" className="flex *:w-6">
          <div><Forma tipo="cerchi" sfondo="nero" segno="rosso" /></div>
          <div><Forma tipo="righe" sfondo="carta" segno="rosso" /></div>
          <div><Forma tipo="quarto" sfondo="carta2" segno="nero" /></div>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-2 py-3">
        {!buona ? (
          <div className="flex flex-col gap-2">
            <h1 className="m-0 text-4xl">Moodboard non trovata</h1>
            <p className="m-0 text-base">{ROVINATO}</p>
          </div>
        ) : (
          <>
            <h1 className="m-0 text-3xl">{buona.parola}, {buona.dir}</h1>

            {serveCatalogo && !cat ? (
              <div className="flex flex-col items-start gap-2">
                <p role="status" className="m-0 text-base">{fallito ? "Non riesco a caricare le foto." : "Carico le foto…"}</p>
                {fallito && (
                  <Button type="button" variant="secondary" size="md" onClick={() => { setFallito(false); setTentativo((n) => n + 1) }}>
                    Riprova
                  </Button>
                )}
              </div>
            ) : (
              <div className="border-2 border-nero">
                <Tavola cat={cat} tavola={buona} />
              </div>
            )}

            <section aria-labelledby="titolo-colori" className="flex flex-col gap-2">
              <h2 id="titolo-colori" className="m-0 text-3xl">Colori</h2>
              <ul className="m-0 flex list-none flex-col border-2 border-nero p-0 text-base">
                {buona.colori.map((c, i) => (
                  <li key={i} className="flex min-h-8 border-nero not-first:border-t-2">
                    <span aria-hidden="true" className="w-12 shrink-0 border-r-2 border-nero" style={{ background: c.hex }} />
                    <span className="flex flex-1 flex-wrap items-center gap-x-2 px-2 py-1">
                      <strong>{c.hex.toUpperCase()}</strong>
                      {c.nome}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {buona.unsplash?.perche && (
              <section aria-labelledby="titolo-perche" className="flex flex-col gap-2">
                <h2 id="titolo-perche" className="m-0 text-3xl">Perché questa moodboard</h2>
                <p className="m-0 text-base">{buona.unsplash.perche}</p>
              </section>
            )}

            {(crediti.length > 0 || serveCatalogo) && (
              <section aria-labelledby="titolo-crediti" className="flex flex-col gap-1">
                <h2 id="titolo-crediti" className="m-0 text-3xl">Crediti</h2>
                <ul className="m-0 flex list-none flex-col p-0 text-base">
                  {crediti.map((f, i) => (
                    <li key={i} className="py-1">
                      Foto di{" "}
                      <a className="py-1 underline" href={f.linkAutore} target="_blank" rel="noreferrer">{f.autore}</a>
                      {" su "}
                      <a className="py-1 underline" href={f.linkFoto} target="_blank" rel="noreferrer">Unsplash</a>
                    </li>
                  ))}
                  {serveCatalogo && (
                    <li>
                      <a className="inline-flex min-h-6 items-center underline" href="https://commons.wikimedia.org/" target="_blank" rel="noreferrer">
                        Foto dal catalogo Wikimedia Commons
                      </a>
                    </li>
                  )}
                </ul>
              </section>
            )}
          </>
        )}

        <section aria-labelledby="titolo-invito" className="mt-auto flex flex-col gap-2 border-t-8 border-nero pt-3">
          <h2 id="titolo-invito" className="m-0 text-3xl">Crea la tua al computer</h2>
          <p className="m-0 text-base">Moodset funziona al computer: apri l'indirizzo e parti da una parola.</p>
          <CopiaLink />
        </section>
      </main>
    </div>
  )
}
