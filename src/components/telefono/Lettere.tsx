import { FONDO, RIEMPI, type Tinta } from "@/components/comuni/Forma"
import { cn } from "@/lib/utils"

/** Una lettera di MOODSET stirata sul suo blocco, come nel manifesto della home. Solo decorazione. */
export function Lettera({ segno, sfondo, inchiostro }: { segno: string; sfondo: Tinta; inchiostro: Tinta }) {
  return (
    <svg viewBox="0 0 60 92" preserveAspectRatio="none" aria-hidden="true" focusable="false" className={cn("block size-full", FONDO[sfondo])}>
      <text x="30" y="86" textAnchor="middle" textLength="48" lengthAdjust="spacingAndGlyphs" fontSize="99" className={cn("font-display font-bold", RIEMPI[inchiostro])}>
        {segno}
      </text>
    </svg>
  )
}
