import { useEffect, useMemo } from "react"
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router"
import { ApriTavola } from "@/components/tavola/ApriTavola"
import { Editor } from "@/components/editor/Editor"
import { leggiCronologia, leggiLinkTavola } from "@/lib/salvataggio/condividi"
import { useMoodset } from "@/stato/contesto"

export default function Moodboard() {
  const { stato, cerca } = useMoodset()
  const [params] = useSearchParams()
  const { state } = useLocation()
  const codice = params.get("m")
  const cronologia = (state as { cronologia?: string } | null)?.cronologia
  const riferimento = codice !== null ? `link:${codice}` : cronologia ? `cronologia:${cronologia}` : null
  const voce = useMemo(() => {
    if (codice !== null) return leggiLinkTavola(codice)
    if (cronologia) return leggiCronologia().find((t) => t.chiave === cronologia) ?? null
    return null
  }, [codice, cronologia])

  // a tavola aperta la voce della cronologia perde link e riferimento: tornando Indietro non si riapre sopra il lavoro
  const navigate = useNavigate()
  const daPulire = riferimento !== null && stato.aperta === riferimento
  useEffect(() => {
    if (daPulire) void navigate({ pathname: "/moodboard", search: cerca }, { replace: true })
  }, [daPulire, cerca, navigate])

  if (riferimento && stato.aperta !== riferimento) {
    return <ApriTavola key={riferimento} voce={voce} riferimento={riferimento} />
  }
  if (!stato.tavola) return <Navigate to={{ pathname: "/", search: cerca }} replace />
  return <Editor tavola={stato.tavola} />
}
