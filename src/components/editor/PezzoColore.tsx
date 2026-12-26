import { useState, type FormEvent } from "react"
import { Errore } from "@/components/comuni/Messaggi"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ESADECIMALE } from "@/lib/direzioni/ai"
import { conColore, type Tavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"
import type { Avvisa } from "./avvisi"
import { ComandiPezzo } from "./ComandiPezzo"
import { contrasto, contrastoInParole } from "./contrasto"

const TESTI_PROVA = [
  { nome: "nero", hex: "#000000" }, // slop-ok: nero puro per misurare il contrasto sul colore generato
  { nome: "bianco", hex: "#FFFFFF" }, // slop-ok: bianco puro per misurare il contrasto sul colore generato
]

/** Conta le aperture del selettore: sta fuori dal componente, che si rimonta cambiando pezzo. */
let aperture = 0

export function PezzoColore({ tavola, i, avvisa }: { tavola: Tavola; i: number; avvisa: Avvisa }) {
  const { cambiaTavola } = useMoodset()
  const c = tavola.colori[i]
  const codice = c.hex.toUpperCase()
  // la bozza segue il colore quando cambia da fuori (annulla, rimescola, selettore)
  const [bozza, setBozza] = useState({ da: c.hex, testo: codice })
  const [errore, setErrore] = useState("")
  // ogni apertura del selettore è un passo di annulla a sé: il numero non si ripete mai
  const [apertura, setApertura] = useState(0)
  if (bozza.da !== c.hex) {
    setBozza({ da: c.hex, testo: codice })
    setErrore("")
  }

  function applica(e?: FormEvent) {
    e?.preventDefault()
    if (c.bloccato) return
    const scritto = bozza.testo.trim()
    const valore = scritto.startsWith("#") ? scritto : "#" + scritto
    if (!ESADECIMALE.test(valore)) {
      setErrore("Scrivi il codice come #A1B2C3: # e sei cifre da 0 a 9 o da A a F.") // slop-ok: esempio di codice in un messaggio
      return
    }
    setErrore("")
    if (valore.toLowerCase() === c.hex.toLowerCase()) return
    cambiaTavola((t) => conColore(t, i, valore.toLowerCase()))
    avvisa(`Colore ${i + 1}: ${valore.toUpperCase()}.`)
  }

  return (
    <>
      <div aria-hidden="true" className="h-[clamp(48px,calc(100dvh-672px),160px)] w-full shrink-0 forced-color-adjust-none" style={{ background: c.hex }} />
      <p className="text-base">{c.nome}</p>
      <form onSubmit={applica} className="flex flex-col gap-1">
        <Label htmlFor="codice-colore" className="text-base font-bold">Codice</Label>
        <div className="flex items-stretch gap-1">
          <Input
            id="codice-colore" value={bozza.testo} maxLength={7} spellCheck={false} autoComplete="off"
            readOnly={c.bloccato} className="text-base"
            aria-invalid={!!errore} aria-describedby="errore-colore"
            onChange={(e) => setBozza({ da: c.hex, testo: e.target.value })}
            onBlur={() => applica()}
          />
          <input
            type="color" aria-label="Scegli il colore" value={c.hex.toLowerCase()} disabled={c.bloccato}
            className="size-6 shrink-0 cursor-pointer border-2 border-nero bg-carta p-0 disabled:cursor-not-allowed disabled:border-grigio-1"
            onClick={() => setApertura(++aperture)}
            onChange={(e) => cambiaTavola((t) => conColore(t, i, e.target.value), `colore-${i}-${apertura}`)}
          />
        </div>
        <Errore id="errore-colore" testo={errore} className="text-base" />
      </form>
      <ul className="m-0 grid list-none grid-cols-2 gap-1 p-0">
        {TESTI_PROVA.map((t) => (
          <li key={t.nome} className="text-base">
            {/* campione disegnato: può avere di proposito poco contrasto, lo dice la frase sotto */}
            <svg aria-hidden="true" className="block h-6 w-full border-2 border-nero forced-color-adjust-none" style={{ background: c.hex }}>
              <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fill={t.hex} className="text-2xl font-bold">
                Aa
              </text>
            </svg>
            Testo {t.nome}: {contrastoInParole(contrasto(c.hex, t.hex))}
          </li>
        ))}
      </ul>
      <ComandiPezzo tavola={tavola} sel={{ tipo: "colore", i }} avvisa={avvisa} />
    </>
  )
}
