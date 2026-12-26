import { useEffect, useRef, useState } from "react"
import { NOMI_COMPOSIZIONI, ORDINE_COMPOSIZIONI, type IdComposizione } from "@/lib/tavola/composizioni"
import { creaPNG, nomeFilePNG, scaricaBlob, tracciaDownload } from "@/lib/esporta/esporta-png"
import { impronta, type Tavola } from "@/lib/tavola/tavola"
import { useMoodset } from "@/stato/contesto"
import type { Avvisa } from "./avvisi"

/** Scarica il PNG della tavola com'è al momento del clic, un file alla volta. */
export function useScarica(avvisa: Avvisa) {
  const { stato, cat, registraPNG, cambiaTavola } = useMoodset()
  const [inCorso, setInCorso] = useState(false)
  const occupato = useRef(false)

  const prova = (composizione: IdComposizione) => {
    cambiaTavola((t) => ({ ...t, composizione }))
    avvisa(`Composizione: ${NOMI_COMPOSIZIONI[composizione]}.`)
  }

  async function scarica(t: Tavola | null = stato.tavola) {
    if (!t) return
    if (occupato.current) {
      avvisa("Sto ancora creando l'immagine precedente: un momento.")
      return
    }
    occupato.current = true
    setInCorso(true)
    avvisa("Sto creando l'immagine…")
    const nuovo = !stato.scaricate.includes(impronta(t))
    const aperta = nuovo ? ORDINE_COMPOSIZIONI[stato.scaricate.length + 1] : undefined
    try {
      const blob = await creaPNG(cat, t)
      const nome = nomeFilePNG(t.parola)
      scaricaBlob(blob, nome)
      void tracciaDownload(t)
      registraPNG(t)
      const esito = `Scaricata: ${nome} (1920×1080).`
      if (aperta) {
        avvisa(`${esito} Si è aperta la composizione ${NOMI_COMPOSIZIONI[aperta]}.`, {
          azione: { nome: `Prova ${NOMI_COMPOSIZIONI[aperta]}`, fai: () => prova(aperta) },
        })
      } else avvisa(esito)
    } catch {
      avvisa("Non riesco a creare l'immagine. Il lavoro è ancora qui: riprova.", {
        errore: true,
        azione: { nome: "Riprova", fai: () => void ultimo.current() },
      })
    } finally {
      occupato.current = false
      setInCorso(false)
    }
  }

  const ultimo = useRef(scarica)
  useEffect(() => {
    ultimo.current = scarica
  })

  return { inCorso, scarica }
}
