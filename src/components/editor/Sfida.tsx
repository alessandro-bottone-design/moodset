import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Check, CircleAlert, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  avanti, chiudi, conferma, DOMANDE_PER_SERIE, domandeDiOggi, giornoLocale, inizia, QUIZ_INIZIALE,
} from "@/lib/tavola/quiz"
import { useMoodset } from "@/stato/contesto"

/** Sfida del giorno: 3 domande, senza tempo né penalità, in una finestra di dialogo. */
export function Sfida() {
  const { stato, modifica } = useMoodset()
  const q = stato.quiz
  // le domande seguono il giorno del quiz: non cambiano a metà, a mezzanotte
  const domande = useMemo(() => domandeDiOggi(new Date(stato.giornoQuiz + "T00:00")), [stato.giornoQuiz])
  const [aperto, setAperto] = useState(false)
  const [scelta, setScelta] = useState("")
  const [avviso, setAvviso] = useState("")
  // il dialog non ha un DialogTrigger: alla chiusura il focus lo restituiamo noi
  const apertura = useRef<HTMLButtonElement>(null)
  const esitoRef = useRef<HTMLHeadingElement>(null)

  const imposta = (f: (x: typeof q) => typeof q) => modifica((s) => ({ ...s, quiz: f(s.quiz) }))
  const d = domande[Math.min(q.n, DOMANDE_PER_SERIE - 1)]
  const data = q.fase === "risposta"
  const finita = q.fase === "fine"

  /** Scheda rimasta aperta oltre mezzanotte: il quiz di ieri si azzera. */
  const diOggi = useCallback(() => {
    const oggi = giornoLocale()
    modifica((s) => (s.giornoQuiz === oggi ? s : { ...s, quiz: QUIZ_INIZIALE, giornoQuiz: oggi }))
  }, [modifica])
  useEffect(diOggi, [diOggi])

  function apri() {
    diOggi()
    imposta(inizia)
    setScelta("")
    setAvviso("")
    setAperto(true)
  }

  function cambiaStato(si: boolean) {
    if (si) return apri()
    imposta(chiudi)
    setAperto(false)
  }

  function conferma_() {
    if (scelta === "") {
      setAvviso("Scegli una risposta.")
      return
    }
    setAvviso("")
    imposta((x) => conferma(x, domande, Number(scelta)))
  }

  function prossima() {
    setScelta("")
    imposta(avanti)
  }

  return (
    <div className="flex flex-col gap-1 border-t-2 border-nero pt-2">
      {finita && !aperto ? (
        <>
          <h2 ref={esitoRef} tabIndex={-1} className="text-2xl focus-visible:outline-2 focus-visible:outline-offset-2">
            Sfida completata
          </h2>
          <p className="text-base">{esito(q.giuste)}</p>
        </>
      ) : (
        <>
          <h2 className="text-2xl">Sfida del giorno</h2>
          <p className="text-base">3 domande, senza tempo né penalità.</p>
          <Button ref={apertura} type="button" variant="secondary" size="md" onClick={apri}>
            {q.n ? "Riprendi la sfida" : "Inizia la sfida"}
          </Button>
        </>
      )}
      <Dialog open={aperto} onOpenChange={cambiaStato}>
        <DialogContent
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            // a sfida finita il pulsante non c'è più: il focus va al titolo dell'esito
            const meta = apertura.current ?? esitoRef.current
            meta?.focus()
          }}
        >
          {finita ? (
            <>
              <DialogHeader>
                <DialogTitle>Sfida completata</DialogTitle>
                <DialogDescription>{esito(q.giuste)}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button">Chiudi</Button>
                </DialogClose>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>
                  Domanda {q.n + 1} di {DOMANDE_PER_SERIE}
                </DialogTitle>
                <DialogDescription>Sfida del giorno</DialogDescription>
              </DialogHeader>
              <p id="quiz-domanda" className="font-bold">
                {d.domanda}
              </p>
              <RadioGroup
                aria-labelledby="quiz-domanda"
                value={data ? String(q.risposta) : scelta}
                onValueChange={setScelta}
                disabled={data}
              >
                {d.risposte.map((t, i) => (
                  <div key={i} className="flex min-h-6 items-center gap-2">
                    <RadioGroupItem id={`quiz-${i}`} value={String(i)} />
                    <Label htmlFor={`quiz-${i}`} className="min-h-6 flex-1 cursor-pointer">
                      <span>
                        {t}
                        {data && i === d.giusta && (
                          <strong className="ml-1 inline-flex items-center gap-1 align-middle">
                            <Check className="size-3" strokeWidth={1.5} aria-hidden="true" />
                            giusta
                          </strong>
                        )}
                      </span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              <div role="alert" className="empty:hidden">
                {avviso && (
                  <p className="flex items-center gap-1 font-bold">
                    <CircleAlert className="size-3" strokeWidth={1.5} aria-hidden="true" />
                    {avviso}
                  </p>
                )}
              </div>
              {data && (
                <p id="spiega" className="flex items-start gap-1">
                  {q.risposta === d.giusta ? (
                    <Check className="mt-1 size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <X className="mt-1 size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  )}
                  <span>
                    <strong>{q.risposta === d.giusta ? "Giusto." : "Non proprio."}</strong> {d.spiegazione}
                  </span>
                </p>
              )}
              <DialogFooter>
                {data ? (
                  <Button type="button" autoFocus aria-describedby="spiega" onClick={prossima}>
                    Avanti
                  </Button>
                ) : (
                  <Button type="button" onClick={conferma_}>
                    Conferma
                  </Button>
                )}
                <DialogClose asChild>
                  <Button type="button" variant="secondary">
                    Chiudi
                  </Button>
                </DialogClose>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

const esito = (giuste: number) =>
  `Hai risposto bene a ${giuste} ${giuste === 1 ? "domanda" : "domande"} su ${DOMANDE_PER_SERIE}. Domani trovi tre domande diverse.`
