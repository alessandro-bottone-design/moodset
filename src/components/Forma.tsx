import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type TipoForma =
  | "quarto" | "quarto2" | "semi" | "semiLato" | "cerchi" | "raggi"
  | "freccia" | "gradoni" | "taglio" | "righe" | "barre" | "punti" | "pieno"
export type Tinta = "nero" | "rosso" | "carta" | "carta2"

export const FONDO: Record<Tinta, string> = { nero: "bg-nero", rosso: "bg-accento", carta: "bg-carta", carta2: "bg-carta-2" }
export const RIEMPI: Record<Tinta, string> = { nero: "fill-nero", rosso: "fill-accento", carta: "fill-carta", carta2: "fill-carta-2" }

const RAGGI = Array.from({ length: 18 }, (_, i) => {
  const [a, b] = [(i * Math.PI) / 9, ((2 * i + 1) * Math.PI) / 18]
  return `M50 50L${50 + 90 * Math.cos(a)} ${50 + 90 * Math.sin(a)}L${50 + 90 * Math.cos(b)} ${50 + 90 * Math.sin(b)}Z`
}).join("")

/** Modulo geometrico costruttivista: campiture piatte che riempiono il blocco da bordo a bordo. Solo decorazione. */
export function Forma({ tipo, sfondo, segno, mossa = false, className }: {
  tipo: TipoForma
  sfondo: Tinta
  segno: Tinta
  /** raggiere che girano e frecce che spingono */
  mossa?: boolean
  className?: string
}) {
  const f = RIEMPI[segno]
  const b = RIEMPI[sfondo]
  const { riquadro, adatta, disegno } = ((): { riquadro: string; adatta: string; disegno: ReactNode } => {
    switch (tipo) {
      case "quarto":
        return { riquadro: "0 0 100 100", adatta: "xMinYMax slice", disegno: <><path d="M0 0A100 100 0 0 1 100 100H0Z" className={f} /><path d="M0 52A48 48 0 0 1 48 100H0Z" className={b} /></> }
      case "quarto2":
        return { riquadro: "0 0 100 100", adatta: "xMaxYMin slice", disegno: <path d="M100 100A100 100 0 0 1 0 0H100Z" className={f} /> }
      case "semi":
        return { riquadro: "0 0 100 50", adatta: "xMidYMax slice", disegno: <><path d="M0 50A50 50 0 0 1 100 50Z" className={f} /><path d="M30 50A20 20 0 0 1 70 50Z" className={b} /></> }
      case "semiLato":
        return { riquadro: "0 0 50 100", adatta: "xMinYMid slice", disegno: <path d="M0 0A50 50 0 0 1 0 100Z" className={f} /> }
      case "cerchi":
        return { riquadro: "0 0 100 100", adatta: "xMidYMid slice", disegno: <><circle cx="50" cy="50" r="46" className={f} /><circle cx="58" cy="50" r="28" className={b} /><circle cx="58" cy="50" r="14" className={f} /></> }
      case "raggi":
        return { riquadro: "0 0 100 100", adatta: "xMidYMid slice", disegno: <><path d={RAGGI} className={cn(f, mossa && "forma-gira")} /><circle cx="50" cy="50" r="17" className={f} /><circle cx="50" cy="50" r="8" className={b} /></> }
      case "freccia":
        return { riquadro: "0 0 100 100", adatta: "none", disegno: <path d="M0 30H56V4L96 50L56 96V70H0Z" className={cn(f, mossa && "forma-spinge")} /> }
      case "gradoni":
        return { riquadro: "0 0 100 100", adatta: "none", disegno: <path d="M0 100V75H25V50H50V25H75V0H100V100Z" className={f} /> }
      case "taglio":
        return { riquadro: "0 0 100 100", adatta: "none", disegno: <path d="M0 100L100 0V100Z" className={f} /> }
      case "righe":
        return { riquadro: "0 0 100 100", adatta: "xMidYMid slice", disegno: <path d={[-60, -12, 36, 84, 132].map((o) => `M${o} 100L${o + 100} 0H${o + 124}L${o + 24} 100Z`).join("")} className={f} /> }
      case "barre":
        return { riquadro: "0 0 100 100", adatta: "none", disegno: <path d="M8 0H30V100H8ZM42 24H64V100H42ZM76 52H92V100H76Z" className={f} /> }
      case "punti":
        return { riquadro: "0 0 100 100", adatta: "xMidYMid meet", disegno: [20, 50, 80].flatMap((cy) => [20, 50, 80].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="11" className={f} />)) }
      default:
        return { riquadro: "0 0 100 100", adatta: "none", disegno: null }
    }
  })()
  return (
    <svg viewBox={riquadro} preserveAspectRatio={adatta} aria-hidden="true" focusable="false" className={cn("block size-full", FONDO[sfondo], className)}>
      {disegno}
    </svg>
  )
}
