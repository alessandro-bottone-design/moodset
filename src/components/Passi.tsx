import { cn } from "@/lib/utils"

const PASSI = ["Parola", "Direzione", "Moodboard"]

/** Barra dei passi: 1 Parola, 2 Direzione, 3 Moodboard. */
export function Passi({ corrente }: { corrente: 1 | 2 | 3 }) {
  return (
    <ol aria-label="Avanzamento" className="m-0 mt-2 grid list-none grid-cols-3 gap-2 p-0 text-base">
      {PASSI.map((nome, i) => {
        const qui = i + 1 === corrente
        return (
          <li
            key={nome}
            aria-current={qui ? "step" : undefined}
            className={cn("flex flex-col gap-1 border-t-2 border-grigio-1 pt-1", qui && "border-nero font-bold")}
          >
            <span>
              {i + 1} {nome}
            </span>
            {qui && <span className="font-normal text-grigio-2">sei qui</span>}
          </li>
        )
      })}
    </ol>
  )
}
