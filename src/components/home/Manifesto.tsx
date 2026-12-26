import { memo, useEffect, useRef, useState } from "react"
import { FONDO, Forma, RIEMPI } from "@/components/comuni/Forma"
import { piano, type Glifo } from "@/lib/manifesto/manifesto"
import { cn } from "@/lib/utils"
import { useMovimento } from "@/stato/useSchermata"
import "@/styles/manifesto.css"

const FONT = '700 1000px Oswald, "Arial Narrow", sans-serif'
/* il canvas misura, l'SVG disegna: stesso font, stesso riquadro */
const misure = new Map<string, Glifo>()
let tela: CanvasRenderingContext2D | null = null

function misura(u: string): Glifo {
  let g = misure.get(u)
  if (!g) {
    tela ??= document.createElement("canvas").getContext("2d")!
    tela.font = FONT
    const m = tela.measureText(u)
    g = {
      x: -m.actualBoundingBoxLeft,
      y: -m.actualBoundingBoxAscent,
      w: Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
      h: Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent),
    }
    misure.set(u, g)
  }
  return g
}

/** Quante volte sono arrivati dei font: 0 finché Oswald non è pronto. */
function useFont() {
  const [giro, setGiro] = useState(0)
  useEffect(() => {
    const rifai = () => {
      misure.clear()
      setGiro((g) => g + 1)
    }
    void document.fonts.load(FONT).finally(rifai)
    document.fonts.addEventListener("loadingdone", rifai)
    return () => document.fonts.removeEventListener("loadingdone", rifai)
  }, [])
  return giro
}

/**
 * La parola a blocchi. Solo decorazione. In `attesa` si ricompone da sola, se il movimento è acceso.
 */
export const Manifesto = memo(function Manifesto({ testo, attesa = false, className }: {
  testo: string
  attesa?: boolean
  className?: string
}) {
  const scena = useRef<HTMLDivElement>(null)
  const [[w, h], setMisure] = useState([0, 0])
  const [variante, setVariante] = useState(0)
  const movimento = useMovimento()
  const font = useFont()
  const gira = attesa && movimento
  /* solo la prima volta i blocchi si aprono da larghezza zero */
  const [apre, setApre] = useState(true)
  const pronto = font > 0 && w > 0
  useEffect(() => {
    if (!pronto) return
    const fine = window.setTimeout(() => setApre(false), 500)
    return () => window.clearTimeout(fine)
  }, [pronto])

  useEffect(() => {
    const occhio = new ResizeObserver(([e]) => setMisure([Math.round(e.contentRect.width), Math.round(e.contentRect.height)]))
    occhio.observe(scena.current!)
    return () => occhio.disconnect()
  }, [])

  useEffect(() => {
    if (!gira) return
    const passo = () => setVariante((v) => v + 1)
    const primo = window.setTimeout(passo, 0)
    const ritmo = window.setInterval(passo, 900)
    return () => {
      window.clearTimeout(primo)
      window.clearInterval(ritmo)
    }
  }, [gira])

  /* ordine fisso nel DOM: un nodo spostato ripartirebbe da capo invece di scorrere */
  const blocchi = (font ? piano(testo, w, h, misura, gira ? variante : 0) : []).sort((a, b) => (a.id < b.id ? -1 : 1))

  return (
    <div ref={scena} aria-hidden="true" className={cn("manifesto", movimento && "manifesto-mosso", movimento && apre && "manifesto-apre", gira && "manifesto-attesa", className)}>
      {blocchi.map((b) => (
        <div
          key={b.id}
          className={cn("manifesto-blocco", FONDO[b.sfondo], b.lettera && "manifesto-lettera", b.sopra && "manifesto-sopra")}
          style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
        >
          {b.lettera ? (
            <svg
              className="manifesto-glifo"
              viewBox={`${b.lettera.g.x} ${b.lettera.g.y} ${b.lettera.g.w} ${b.lettera.g.h}`}
              preserveAspectRatio="none"
              focusable="false"
              style={{ left: b.lettera.x, top: b.lettera.y, width: b.lettera.w, height: b.lettera.h }}
            >
              <text className={RIEMPI[b.segno]}>{b.lettera.testo}</text>
            </svg>
          ) : (
            b.tipo !== "pieno" && <Forma tipo={b.tipo} sfondo={b.sfondo} segno={b.segno} mossa={movimento} />
          )}
        </div>
      ))}
    </div>
  )
})
