import type { CSSProperties } from "react"
import { Check } from "lucide-react"
import { motion } from "motion/react"
import { Illustrazione } from "@/components/Illustrazione"
import { urlFoto, type Catalogo } from "@/lib/catalogo"
import { famiglia, type FontTitolo } from "@/lib/font"
import { COL, IMG, nomeImmagine, tinte, type Selezione, type Tavola as DatiTavola } from "@/lib/tavola"
import { cn } from "@/lib/utils"
import { useMovimento } from "@/stato/useSchermata"

type Riquadro = [number, number, number, number]

const stilePezzo = ([x, y, w, h]: Riquadro): CSSProperties =>
  ({
    "--x": `${x / 19.2}%`,
    "--y": `${y / 10.8}%`,
    "--w": `${w / 19.2}%`,
    "--h": `${h / 10.8}%`,
  }) as CSSProperties

const PEZZO =
  "pezzo cursor-pointer overflow-hidden border-0 bg-carta p-0 text-left text-nero focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2"

/** Segno della selezione dentro il pezzo, così non copre il contorno del focus. */
function Selezionato() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 border-2 border-accento">
      <span className="absolute inset-0 border-2 border-accento" />
    </span>
  )
}

function Spunta() {
  return (
    <span aria-hidden="true" className="absolute top-0 right-0 z-10 border-2 border-nero bg-carta p-0">
      <Check className="size-3" strokeWidth={1.5} aria-hidden="true" />
    </span>
  )
}

/** La tavola 16:9: titolo, 5 immagini, 5 colori, nelle stesse posizioni del PNG. */
export function Tavola({
  cat,
  tavola,
  sel,
  font,
  onSeleziona,
}: {
  cat: Catalogo
  tavola: DatiTavola
  sel: Selezione
  font: FontTitolo
  onSeleziona: (s: Selezione) => void
}) {
  const mov = useMovimento()
  const entra = (i: number) => ({
    initial: mov ? { opacity: 0, y: 16 } : (false as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, ease: "easeOut" as const, delay: mov ? i * 0.04 : 0 },
  })
  const scelto = (tipo: Selezione["tipo"], i: number) => sel.tipo === tipo && sel.i === i
  return (
    <div className="tavola-wrap border-2 border-nero">
      <div className="tavola bg-carta" role="group" aria-label="Moodboard: 5 immagini e 5 colori">
        <div className="tavola-titolo font-bold" style={{ fontFamily: famiglia(font) }}>
          {tavola.parola}, {tavola.dir}
        </div>
        {tavola.immagini.map((m, i) => (
          <motion.button
            key={i}
            type="button"
            className={cn(PEZZO, "immagine")}
            style={stilePezzo(IMG[i])}
            aria-pressed={scelto("immagine", i)}
            aria-label={`Immagine ${i + 1}: ${nomeImmagine(cat, m)}${m.ok ? ", approvato" : ""}`}
            onClick={() => onSeleziona({ tipo: "immagine", i })}
            {...entra(i)}
          >
            {m.tipo === "foto" ? (
              <motion.img
                key={m.n}
                src={urlFoto(cat, m.n)}
                alt=""
                decoding="async"
                className="absolute inset-0 size-full object-cover"
                initial={mov ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
              />
            ) : (
              <Illustrazione
                soggetto={m.s}
                colori={tinte(tavola, m.giro)}
                larghezza={IMG[i][2]}
                altezza={IMG[i][3]}
                className="absolute inset-0 size-full object-cover"
              />
            )}
            {scelto("immagine", i) && <Selezionato />}
            {m.ok && <Spunta />}
          </motion.button>
        ))}
        {tavola.colori.map((c, i) => (
          <motion.button
            key={i}
            type="button"
            className={cn(PEZZO, "colore flex flex-col items-stretch")}
            style={stilePezzo(COL[i])}
            aria-pressed={scelto("colore", i)}
            aria-label={`Colore ${i + 1}: ${c.hex} ${c.nome}${c.ok ? ", approvato" : ""}`}
            onClick={() => onSeleziona({ tipo: "colore", i })}
            {...entra(i + 5)}
          >
            <span className="flex-1" style={{ background: c.hex }} />
            <span className="min-h-8 px-1 [overflow-wrap:anywhere]" style={{ fontSize: "max(1rem, 1.55cqw)", lineHeight: 1.25 }}>
              {c.hex} {c.nome}
            </span>
            {scelto("colore", i) && <Selezionato />}
            {c.ok && <Spunta />}
          </motion.button>
        ))}
      </div>
    </div>
  )
}
