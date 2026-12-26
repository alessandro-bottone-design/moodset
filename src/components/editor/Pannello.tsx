import type { ReactNode } from "react"
import { Tabs } from "radix-ui"

export type Scheda = "pezzo" | "composizione" | "esporta"

const SCHEDE: { id: Scheda; nome: string }[] = [
  { id: "pezzo", nome: "Pezzo" },
  { id: "composizione", nome: "Composizione" },
  { id: "esporta", nome: "Esporta" },
]

/** Pannello a destra: tre schede, il perché della direzione e, fisso in fondo, «Affina». */
export function Pannello({
  scheda,
  onScheda,
  contenuti,
  perche,
  affina,
}: {
  scheda: Scheda
  onScheda: (s: Scheda) => void
  contenuti: Record<Scheda, ReactNode>
  perche?: string
  affina: ReactNode
}) {
  return (
    <aside
      aria-label="Strumenti"
      className="flex min-h-0 min-w-0 flex-col border-t-8 border-nero lg:border-t-0 lg:border-l-8"
    >
      <Tabs.Root value={scheda} onValueChange={(v) => onScheda(v as Scheda)} className="flex min-h-0 flex-1 flex-col">
        <Tabs.List aria-label="Strumenti" className="grid shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)] border-b-4 border-nero">
          {SCHEDE.map((s) => (
            <Tabs.Trigger
              key={s.id}
              value={s.id}
              className="min-h-6 min-w-0 cursor-pointer border-l-2 border-nero bg-carta font-display text-base font-bold uppercase first:border-l-0 focus-visible:outline-3 focus-visible:-outline-offset-8 data-[state=active]:bg-nero data-[state=active]:text-carta data-[state=active]:focus-visible:outline-carta forced-colors:data-[state=active]:bg-[Highlight] forced-colors:data-[state=active]:text-[HighlightText]"
            >
              {s.nome}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2">
          {SCHEDE.map((s) => (
            <Tabs.Content key={s.id} value={s.id} className="flex flex-col gap-2">
              {contenuti[s.id]}
            </Tabs.Content>
          ))}
          {perche && (
            <section aria-labelledby="titolo-perche" className="flex flex-col gap-1 border-t-2 border-nero pt-2">
              <h2 id="titolo-perche" className="text-2xl">Perché questa moodboard</h2>
              <p className="text-base">{perche}</p>
            </section>
          )}
        </div>
      </Tabs.Root>
      {affina}
    </aside>
  )
}
