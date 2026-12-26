import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { haFotoMie, linkTavola, salvaTavola } from "@/lib/salvataggio/condividi"
import { scaricaBlob } from "@/lib/esporta/esporta-png"
import { asePalette, cssPalette, nomeFile, svgPalette } from "@/lib/esporta/esporta-palette"
import type { Tavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"
import type { Avvisa } from "./avvisi"

export interface Condivisione {
  tavola: Tavola
  url: string
}

/** Il link vale per una tavola sola: se cambia, il blocco sparisce e il focus che era dentro va restituito. */
function BloccoLink({ onTolto, children }: { onTolto: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const tolto = useRef(onTolto)
  useLayoutEffect(() => {
    const blocco = ref.current!
    const restituisci = tolto.current
    blocco.scrollIntoView({ block: "nearest" })
    return () => {
      if (blocco.contains(document.activeElement)) restituisci()
    }
  }, [])
  return <div ref={ref} className="flex min-w-0 flex-col gap-1">{children}</div>
}

export function SchedaEsporta({
  tavola,
  avvisa,
  condivisione,
  onCondivisione,
}: {
  tavola: Tavola
  avvisa: Avvisa
  /** vive nell'editor, così il link resta cambiando scheda */
  condivisione: Condivisione | null
  onCondivisione: (c: Condivisione) => void
}) {
  const { essenziale } = useMoodset()
  const [aMano, setAMano] = useState("")
  const campoAMano = useRef<HTMLTextAreaElement>(null)
  const campoLink = useRef<HTMLInputElement>(null)
  const salva = useRef<HTMLButtonElement>(null)
  // un link vale solo per la tavola da cui è nato
  const link = condivisione?.tavola === tavola ? condivisione.url : ""

  useEffect(() => {
    campoAMano.current?.focus()
    campoAMano.current?.select()
  }, [aMano])

  async function copia(testo: string, esito: string) {
    try {
      await navigator.clipboard.writeText(testo)
      setAMano("")
      avvisa(esito)
    } catch {
      setAMano(testo)
      avvisa("Non riesco a copiare da solo. Il testo è selezionato: copialo con il comando del browser.")
    }
  }

  async function copiaLink() {
    try {
      await navigator.clipboard.writeText(link)
      avvisa("Link copiato.")
    } catch {
      campoLink.current?.focus()
      campoLink.current?.select()
      avvisa("Il link è selezionato. Copialo con il comando del browser.")
    }
  }

  function condividi() {
    onCondivisione({ tavola, url: linkTavola(tavola, essenziale) })
    try {
      salvaTavola(tavola)
      avvisa("Moodboard salvata. Ora puoi copiare il link.")
    } catch {
      avvisa("Non riesco a salvare la moodboard in questo browser. Puoi copiare il link.", { errore: true })
    }
  }

  function scaricaAse() {
    const nome = nomeFile(tavola, "ase")
    scaricaBlob(asePalette(tavola), nome)
    avvisa(`Scaricata: ${nome}.`)
  }

  return (
    <>
      <h2 className="sr-only">Esporta</h2>
      <ul aria-label="Codici colore" className="m-0 list-none border-t-2 border-nero p-0">
        {tavola.colori.map((c) => ({ ...c, hex: c.hex.toUpperCase() })).map((c, i) => (
          <li key={i}>
            <button
              type="button"
              aria-label={`Copia ${c.hex} ${c.nome}`}
              className="flex min-h-6 w-full cursor-pointer items-stretch gap-2 border-b-2 border-nero text-left text-base focus-visible:outline-3 focus-visible:-outline-offset-4 hover:bg-carta-2"
              onClick={() => void copia(c.hex, `${c.hex} copiato.`)}
            >
              <span aria-hidden="true" className="w-8 shrink-0 forced-color-adjust-none" style={{ background: c.hex }} />
              <span className="min-w-0 flex-1 self-center wrap-anywhere">
                {c.hex} {c.nome}
              </span>
              <Copy className="mr-1 size-3 shrink-0 self-center" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-2 gap-1 *:px-1 *:whitespace-normal">
        <Button type="button" variant="secondary" size="md" onClick={() => void copia(tavola.colori.map((c) => c.hex.toUpperCase()).join(", "), "Codici copiati.")}>
          Copia tutti i codici
        </Button>
        <Button type="button" variant="secondary" size="md" onClick={() => void copia(cssPalette(tavola), "CSS copiato.")}>
          Copia CSS
        </Button>
        <Button type="button" variant="secondary" size="md" onClick={() => void copia(svgPalette(tavola), "SVG copiato. Incollalo in Figma.")}>
          Copia SVG per Figma
        </Button>
        <Button type="button" variant="secondary" size="md" onClick={scaricaAse}>
          Scarica ASE per Adobe
        </Button>
      </div>
      {aMano && (
        <div className="flex flex-col gap-1">
          <Label htmlFor="testo-da-copiare" className="text-base font-bold">Testo da copiare</Label>
          <textarea
            id="testo-da-copiare" ref={campoAMano} readOnly value={aMano} rows={4}
            className="w-full border-2 border-nero bg-tavola p-1 text-base"
          />
        </div>
      )}
      {haFotoMie(tavola) && (
        <p id="avviso-foto" className="text-base">
          Nel link le tue foto diventano campi di colore: restano solo in questo browser.
        </p>
      )}
      <Button
        ref={salva} type="button" variant="secondary" size="md" className="shrink-0" onClick={condividi}
        aria-describedby={haFotoMie(tavola) ? "avviso-foto" : undefined}
      >
        Salva e condividi
      </Button>
      {link && (
        <BloccoLink onTolto={() => salva.current?.focus()}>
          <Label htmlFor="link-tavola" className="text-base font-bold">Link alla moodboard salvata</Label>
          <Input id="link-tavola" ref={campoLink} value={link} readOnly className="text-base" onFocus={(e) => e.target.select()} />
          <Button type="button" variant="secondary" size="md" onClick={() => void copiaLink()}>Copia link</Button>
        </BloccoLink>
      )}
    </>
  )
}
