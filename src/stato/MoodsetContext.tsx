import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useNavigate, useSearchParams } from "react-router"
import { caricaCatalogo, type Catalogo } from "@/lib/direzioni/catalogo"
import { tavolaNelCatalogo } from "@/lib/salvataggio/condividi"
import { giornoLocale, QUIZ_INIZIALE } from "@/lib/tavola/quiz"
import { leggiSessione, salvaSessione } from "@/lib/salvataggio/sessione"
import { avanti, avanza, indietro, STORIA_VUOTA } from "@/lib/salvataggio/storia"
import { impronta, type Tavola } from "@/lib/tavola/tavola"
import { Contesto, type Stato, type Valore } from "./contesto"

const INIZIALE: Stato = {
  ...STORIA_VUOTA,
  parola: "",
  ric: null,
  direzioniAI: [],
  giro: 0,
  aperta: null,
  scelta: null,
  sel: { tipo: "immagine", i: 0 },
  scaricate: [],
  quiz: QUIZ_INIZIALE,
  giornoQuiz: "",
}

function statoIniziale(): Stato {
  const s: Stato = { ...INIZIALE, ...leggiSessione() }
  const oggi = giornoLocale()
  return s.giornoQuiz === oggi ? s : { ...s, quiz: QUIZ_INIZIALE, giornoQuiz: oggi }
}

/** Il catalogo serve per le direzioni di riserva e per le tavole con le sue foto. */
const serveCatalogo = (s: Stato) => !!s.ric || !!s.tavola?.immagini.some((m) => m.tipo === "foto")

/** Toglie dalla sessione ciò che il catalogo non sa mostrare (tutto ciò che lo richiede, se non è arrivato). */
function conCatalogo(s: Stato, cat: Catalogo | null): Stato {
  const ricBuono = !s.ric || (!!cat && s.ric.temi.every((n) => n < cat.temi.length) &&
    (s.ric.principale ?? []).every(([, , foto]) => foto.every((n) => n < cat.ids.length)))
  const tavolaBuona = !s.tavola || (cat ? tavolaNelCatalogo(cat, s.tavola) : s.tavola.immagini.every((m) => m.tipo !== "foto"))
  if (ricBuono && tavolaBuona) return s
  return {
    ...s,
    ...(ricBuono ? {} : { ric: null, scelta: null, giro: 0 }),
    ...(tavolaBuona ? {} : { ...STORIA_VUOTA, aperta: null }),
  }
}

export function MoodsetProvider({ children }: { children: ReactNode }) {
  const [stato, setStato] = useState<Stato>(statoIniziale)
  const [cat, setCat] = useState<Catalogo | null>(null)
  const [pronto, setPronto] = useState(() => !serveCatalogo(stato))
  const [fermo, setFermo] = useState(false)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const essenziale = params.has("essenziale")
  const cerca = essenziale ? "?essenziale" : ""

  const caricaCat = useCallback(async () => {
    const c = await caricaCatalogo()
    setCat(c)
    return c
  }, [])

  /** Lo stato ridotto per un catalogo non arrivato: non si salva, così ricaricando si ritrova il lavoro. */
  const provvisorio = useRef<Stato | null>(null)

  useEffect(() => {
    if (pronto) return
    let attivo = true
    const riprendi = (c: Catalogo | null) => {
      if (!attivo) return
      const ripreso = conCatalogo(stato, c)
      if (!c) provvisorio.current = ripreso
      setStato(ripreso)
      setPronto(true)
    }
    caricaCat().then(riprendi, () => riprendi(null))
    return () => {
      attivo = false
    }
  }, [pronto, stato, caricaCat])

  useEffect(() => {
    if (stato === provvisorio.current) return
    const { parola, ric, direzioniAI, giro, scelta, aperta, tavola, sel, scaricate, quiz, giornoQuiz } = stato
    const salva = () => {
      annullaAttesa()
      salvaSessione({ parola, ric, direzioniAI, giro, scelta, aperta, tavola, sel, scaricate, quiz, giornoQuiz })
    }
    const attesa = window.setTimeout(salva, 200)
    // chi ricarica o chiude subito dopo una modifica non la perde; a salvataggio fatto non si riscrive,
    // per non coprire il lavoro di un'altra scheda
    window.addEventListener("pagehide", salva)
    function annullaAttesa() {
      window.clearTimeout(attesa)
      window.removeEventListener("pagehide", salva)
    }
    return annullaAttesa
  }, [stato])

  const modifica = useCallback((f: (s: Stato) => Stato) => setStato(f), [])
  const apriTavola = useCallback((tavola: Tavola, altro: Partial<Stato> = {}) =>
    setStato((s) => ({ ...s, sel: { tipo: "immagine", i: 0 }, ...altro, ...STORIA_VUOTA, tavola })), [])
  const cambiaTavola = useCallback((f: (t: Tavola) => Tavola, unione?: string) =>
    setStato((s) => (s.tavola ? avanza(s, f(s.tavola), unione) : s)), [])
  const annulla = useCallback(() => setStato(indietro), [])
  const ripeti = useCallback(() => setStato(avanti), [])
  const registraPNG = useCallback((t: Tavola) => {
    const i = impronta(t)
    setStato((s) => (s.scaricate.includes(i) ? s : { ...s, scaricate: [...s.scaricate, i] }))
  }, [])

  const vai = useCallback(
    (percorso: string, state?: unknown) => navigate({ pathname: percorso, search: cerca }, { state }),
    [navigate, cerca],
  )

  const valore = useMemo<Valore>(
    () => ({
      stato, modifica, apriTavola, cambiaTavola, annulla, ripeti, registraPNG, cat, caricaCat, pronto, fermo,
      alternaFermo: () => setFermo((f) => !f),
      essenziale, vai, cerca,
    }),
    [stato, modifica, apriTavola, cambiaTavola, annulla, ripeti, registraPNG, cat, caricaCat, pronto, fermo, essenziale, vai, cerca],
  )
  return <Contesto.Provider value={valore}>{children}</Contesto.Provider>
}
