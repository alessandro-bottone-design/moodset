import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { useLocation, useNavigate, useSearchParams } from "react-router"
import { caricaCatalogo, type Catalogo } from "@/lib/catalogo"
import { QUIZ_INIZIALE } from "@/lib/quiz"
import { riconosci } from "@/lib/ricerca"
import { Contesto, type Stato, type Valore } from "./contesto"

const INIZIALE: Stato = {
  parola: "",
  ric: null,
  giro: 0,
  scelta: null,
  tavola: null,
  sel: { tipo: "colore", i: 0 },
  completate: 3,
  scaricate: [],
  font: "Archivo",
  quiz: QUIZ_INIZIALE,
}

export function MoodsetProvider({ children }: { children: ReactNode }) {
  const [stato, setStato] = useState<Stato>(INIZIALE)
  const [cat, setCat] = useState<Catalogo | null>(null)
  const [fermo, setFermo] = useState(false)
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const essenziale = params.has("essenziale")
  const cerca = essenziale ? "?essenziale" : ""

  // il catalogo parte a caricarsi subito, in un file a parte; la prima schermata non lo aspetta
  useEffect(() => {
    caricaCatalogo().then(setCat, () => undefined)
  }, [])

  const caricaCat = useCallback(async () => {
    const c = await caricaCatalogo()
    setCat(c)
    return c
  }, [])

  const modifica = useCallback((f: (s: Stato) => Stato) => setStato(f), [])

  const avvia = useCallback((parola: string, c: Catalogo) => {
    setStato((s) =>
      parola === s.parola && s.ric
        ? s
        : { ...s, parola, ric: riconosci(c, parola), giro: 0, scelta: null, tavola: null },
    )
  }, [])

  const alternaEssenziale = useCallback(() => {
    // indirizzo pulito: «?essenziale» e non «?essenziale=»
    navigate({ pathname: location.pathname, search: essenziale ? "" : "?essenziale" }, { replace: true, state: location.state })
  }, [navigate, location.pathname, location.state, essenziale])

  const vai = useCallback(
    (percorso: string, state?: unknown) => navigate({ pathname: percorso, search: cerca }, { state }),
    [navigate, cerca],
  )

  const valore = useMemo<Valore>(
    () => ({
      stato, modifica, cat, caricaCat, avvia, fermo,
      alternaFermo: () => setFermo((f) => !f),
      essenziale, alternaEssenziale, vai, cerca,
    }),
    [stato, modifica, cat, caricaCat, avvia, fermo, essenziale, alternaEssenziale, vai, cerca],
  )
  return <Contesto.Provider value={valore}>{children}</Contesto.Provider>
}

