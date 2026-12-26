import { Illustrazione } from "@/components/comuni/Illustrazione"
import { urlFoto, type Catalogo } from "@/lib/direzioni/catalogo"
import { COMPOSIZIONI, type IdComposizione, type Riquadro } from "@/lib/tavola/composizioni"
import { posto, ritaglio } from "@/lib/tavola/foto"
import { useFotoMia } from "@/lib/salvataggio/foto-mie"
import { tinte, type ImmagineTavola, type Tavola } from "@/lib/tavola/tavola"
import { impaginaTitolo, useFontPronti } from "@/lib/tavola/titolo"
import { cn } from "@/lib/utils"
import "@/styles/tavola.css"

/** Cosa c'è dentro un posto foto: scatto, disegno o campo di colore. */
export function ContenutoFoto({
  cat,
  tavola,
  immagine: m,
  riquadro,
  piccola = false,
  className,
}: {
  cat: Catalogo | null
  tavola: Tavola
  immagine: ImmagineTavola
  riquadro: Riquadro
  piccola?: boolean
  className?: string
}) {
  const mia = useFotoMia(m.tipo === "mia" ? m.id : null)
  const src =
    m.tipo === "unsplash" ? (piccola ? m.foto.urlPiccola : m.foto.url)
    : m.tipo === "foto" && cat ? urlFoto(cat, m.n)
    : mia
  if (m.tipo === "disegno") {
    return (
      <Illustrazione
        soggetto={m.s}
        colori={tinte(tavola, m.giro)}
        larghezza={riquadro[2]}
        altezza={riquadro[3]}
        className="absolute inset-0 size-full"
      />
    )
  }
  const fondo = m.tipo === "unsplash" ? m.foto.colore : m.tipo === "mia" || m.tipo === "vuota" ? m.colore : undefined
  return (
    <span className="absolute inset-0 block bg-carta-2" style={{ backgroundColor: fondo }}>
      {src && (
        <img
          key={src}
          src={src}
          alt=""
          decoding="async"
          crossOrigin={m.tipo === "unsplash" ? "anonymous" : undefined}
          loading={piccola ? "lazy" : undefined}
          className={cn("absolute inset-0 size-full object-cover", className)}
        />
      )}
    </span>
  )
}

/** La tavola in piccolo, senza testi né comandi: il titolo è un blocco per riga. */
export function Miniatura({
  cat,
  tavola,
  composizione,
  className,
}: {
  cat: Catalogo | null
  tavola: Tavola
  composizione: IdComposizione
  className?: string
}) {
  useFontPronti(tavola)
  const g = COMPOSIZIONI[composizione]
  return (
    <span aria-hidden="true" className={cn("miniatura relative block aspect-video overflow-hidden bg-tavola", className)}>
      {g.foto.map((f, i) => (
        <span key={i} className="campo block" style={{ ...posto(f.riquadro), clipPath: ritaglio(f) }}>
          <ContenutoFoto cat={cat} tavola={tavola} immagine={tavola.immagini[i]} riquadro={f.riquadro} piccola />
        </span>
      ))}
      {g.colori.map(({ forma }, i) => (
        <span
          key={i}
          className="campo block"
          style={{ ...posto(forma.riquadro), clipPath: ritaglio(forma), background: tavola.colori[i].hex }}
        />
      ))}
      {impaginaTitolo(tavola.parola, tavola.dir, tavola.font, composizione).map((r, i) => (
        <span
          key={i}
          className="campo block bg-nero"
          style={posto([r.x, r.y - r.corpo * 0.68, r.larghezza, r.corpo * 0.68])}
        />
      ))}
    </span>
  )
}
