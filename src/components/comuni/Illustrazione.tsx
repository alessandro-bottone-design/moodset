import { useEffect, useRef } from "react"
import { disegna } from "@/lib/direzioni/illustrazioni"

/** Illustrazione disegnata dal codice per le parole fuori catalogo. */
export function Illustrazione({
  soggetto,
  colori,
  larghezza,
  altezza,
  className,
}: {
  soggetto: number
  colori: string[]
  larghezza: number
  altezza: number
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const chiave = colori.join()
  useEffect(() => {
    const ctx = ref.current?.getContext("2d")
    if (ctx) disegna(ctx, soggetto, chiave.split(","), 0, 0, larghezza, altezza)
  }, [soggetto, chiave, larghezza, altezza])
  return <canvas ref={ref} width={larghezza} height={altezza} aria-hidden="true" className={className} />
}
