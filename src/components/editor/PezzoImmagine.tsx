import { useRef, useState, type ChangeEvent } from "react"
import { Upload } from "lucide-react"
import { Illustrazione } from "@/components/comuni/Illustrazione"
import { Errore, Stato } from "@/components/comuni/Messaggi"
import { Button } from "@/components/ui/button"
import { urlFoto } from "@/lib/direzioni/catalogo"
import { aggiungiFoto, useFotoMia } from "@/lib/salvataggio/foto-mie"
import { conImmagine, nomeImmagine, tinte, type Tavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"
import type { Avvisa } from "./avvisi"
import { ComandiPezzo } from "./ComandiPezzo"

function Anteprima({ tavola, i }: { tavola: Tavola; i: number }) {
  const { cat } = useMoodset()
  const m = tavola.immagini[i]
  const mia = useFotoMia(m.tipo === "mia" ? m.id : null)
  const src = m.tipo === "unsplash" ? m.foto.urlPiccola : m.tipo === "foto" && cat ? urlFoto(cat, m.n) : mia
  const colore = m.tipo === "unsplash" ? m.foto.colore : m.tipo === "mia" || m.tipo === "vuota" ? m.colore : undefined
  return (
    <div
      aria-hidden="true"
      className="h-[clamp(80px,calc(100dvh-608px),240px)] w-full shrink-0 overflow-hidden"
      style={{ background: colore }}
    >
      {src ? (
        <img src={src} alt="" className="size-full object-cover" />
      ) : m.tipo === "disegno" ? (
        <Illustrazione soggetto={m.s} colori={tinte(tavola, m.giro)} larghezza={384} altezza={240} className="size-full object-cover" />
      ) : null}
    </div>
  )
}

export function PezzoImmagine({ tavola, i, avvisa }: { tavola: Tavola; i: number; avvisa: Avvisa }) {
  const { cat, cambiaTavola } = useMoodset()
  const [errore, setErrore] = useState("")
  const [attesa, setAttesa] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const m = tavola.immagini[i]

  async function carica(e: ChangeEvent<HTMLInputElement>) {
    const scelto = e.target.files?.[0]
    e.target.value = ""
    if (!scelto) return
    setErrore("")
    setAttesa(true)
    try {
      const { id, nome, colore } = await aggiungiFoto(scelto)
      cambiaTavola((t) =>
        t.immagini[i].bloccato ? t : conImmagine(t, i, { tipo: "mia", id, nome, colore, bloccato: false }),
      )
      avvisa(`Foto caricata al posto dell'immagine ${i + 1}.`)
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Non riesco a leggere il file. Scegline un altro.")
    } finally {
      setAttesa(false)
    }
  }

  function apriFile() {
    if (m.bloccato) avvisa("È bloccato: sbloccalo per caricare una foto.")
    else if (!attesa) file.current?.click()
  }

  return (
    <>
      <Anteprima tavola={tavola} i={i} />
      {/* le descrizioni di Unsplash sono in inglese */}
      <p lang={m.tipo === "unsplash" ? "en" : undefined} className="text-base wrap-anywhere">{nomeImmagine(cat, m)}</p>
      {m.tipo === "unsplash" && (
        <p className="text-base">
          Foto di <a className="underline" href={m.foto.linkAutore} target="_blank" rel="noreferrer">{m.foto.autore}</a>
          {" su "}<a className="underline" href={m.foto.linkFoto} target="_blank" rel="noreferrer">Unsplash</a>
        </p>
      )}
      <ComandiPezzo tavola={tavola} sel={{ tipo: "immagine", i }} avvisa={avvisa} />
      <Button type="button" variant="secondary" size="md" className="shrink-0" aria-disabled={m.bloccato || attesa} onClick={apriFile}>
        <Upload className="size-3" strokeWidth={1.5} aria-hidden="true" />
        Carica una foto
      </Button>
      <input ref={file} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void carica(e)} />
      <Stato testo={attesa ? "Preparo la foto…" : ""} className="text-base" />
      <Errore testo={errore} className="text-base" />
      <p className="text-base text-grigio-2">La foto che carichi resta solo in questo browser.</p>
    </>
  )
}
