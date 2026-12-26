import { useEffect, useId } from "react"
import { Check } from "lucide-react"
import { motion } from "motion/react"
import { Illustrazione } from "@/components/comuni/Illustrazione"
import { altFoto, urlFoto, type Catalogo } from "@/lib/direzioni/catalogo"
import type { Direzione } from "@/lib/direzioni/direzioni"
import { caricaFont, famiglia, type FontTitolo } from "@/lib/tavola/font"
import { SOGGETTI } from "@/lib/direzioni/illustrazioni"
import { cn } from "@/lib/utils"
import { useMovimento } from "@/stato/useSchermata"

interface Immagine {
  src: string
  alt: string
  colore?: string
}

function immagini(cat: Catalogo | null, dir: Direzione): Immagine[] {
  if (dir.tipo === "unsplash")
    return dir.foto.map((f, i) => ({
      src: i ? f.urlPiccola : f.url,
      alt: f.alt || "Foto di " + f.autore,
      colore: f.colore,
    }))
  if (dir.tipo === "foto" && cat) return dir.foto.map((n) => ({ src: urlFoto(cat, n), alt: altFoto(cat, n) }))
  return []
}

/** Più il nome è lungo, più è piccolo: due righe stanno sempre nella testa della carta. */
function corpoNome(nome: string, font: FontTitolo) {
  const ingombro = nome.length * (font === "Space Mono" ? 1.4 : font === "Oswald" ? 1 : 1.2)
  return ingombro <= 16 ? "text-2xl sm:text-[32px]" : ingombro <= 30 ? "text-xl sm:text-2xl" : "text-xl"
}

/** Cella del mosaico: la prima è larga il doppio delle altre. */
const cella = (i: number) => cn("relative min-h-0 border-2 border-tavola", i === 0 ? "col-span-4" : "col-span-2")

/** Una delle tre direzioni: nome, mosaico di 5 immagini, frase, 5 colori. Tutta la carta è il radio. */
export function CartaDirezione({
  cat,
  dir,
  indice,
  scelta,
  attesa,
  onScegli,
}: {
  cat: Catalogo | null
  dir: Direzione
  indice: number
  scelta: boolean
  /** si stanno cercando altre direzioni: la carta resta visibile ma non si sceglie */
  attesa: boolean
  onScegli: () => void
}) {
  const id = useId()
  const mov = useMovimento()
  const font: FontTitolo = dir.tipo === "unsplash" ? dir.font : "Oswald"
  useEffect(() => void caricaFont(font), [font])
  const foto = immagini(cat, dir)
  const colori = dir.colori.map((c) => c.hex)
  const alt = dir.tipo === "disegni" ? `disegno, ${SOGGETTI[dir.disegni[0]]}` : foto[0]?.alt
  return (
    <motion.label
      className={cn(
        "group flex min-w-0 flex-col bg-carta has-checked:bg-accento has-checked:px-1 has-checked:pb-1 has-focus-visible:outline-4 has-focus-visible:-outline-offset-4 has-checked:has-focus-visible:outline-carta lg:row-span-4 lg:grid lg:grid-rows-subgrid",
        attesa ? "cursor-wait" : "cursor-pointer",
      )}
      initial={mov ? { y: 24 } : false}
      animate={{ y: 0 }}
      // parte quando il taglio sta uscendo: niente dissolvenza, le carte sono già piene
      transition={{ duration: 0.25, ease: "easeOut", delay: mov ? 0.2 + indice * 0.06 : 0 }}
    >
      <span className="flex min-h-[56px] items-center justify-between gap-1 border-b-2 border-nero py-1 pr-1 pl-2 group-has-checked:pr-0 group-has-checked:border-accento group-has-checked:pl-1 group-has-checked:text-carta">
        <input
          type="radio"
          name="direzione"
          value={indice}
          checked={scelta}
          onChange={onScegli}
          className="sr-only scroll-mb-[160px]"
          aria-labelledby={`${id}-n`}
          aria-describedby={`${id}-d ${id}-c`}
        />
        <span
          id={`${id}-n`}
          title={dir.nome}
          className={cn("line-clamp-2 min-w-0 leading-[1.1] font-bold uppercase wrap-anywhere", corpoNome(dir.nome, font))}
          style={{ fontFamily: famiglia(font) }}
        >
          {dir.nome}
        </span>
        <span
          aria-hidden="true"
          className="flex min-h-[40px] w-[96px] shrink-0 items-center justify-center gap-1 text-base font-bold group-has-checked:bg-carta group-has-checked:text-nero group-has-focus-visible:outline-3 group-has-focus-visible:-outline-offset-4"
        >
          {scelta && !attesa && <Check className="size-3" strokeWidth={1.5} aria-hidden="true" />}
          {attesa ? "Attendi" : scelta ? "Scelta" : "Scegli"}
        </span>
      </span>
      <span
        className={cn(
          "grid aspect-4/3 min-h-0 grid-cols-6 grid-rows-[minmax(0,1.5fr)_minmax(0,1fr)] bg-tavola [@media(min-width:1280px)_and_(min-height:720px)]:aspect-auto",
          attesa && "grayscale",
        )}
      >
        {dir.tipo === "disegni"
          ? dir.disegni.map((s, i) => (
            <span key={i} className={cella(i)}>
              <Illustrazione
                soggetto={s}
                // stessa rotazione dei colori che avrà la tavola
                colori={colori.map((_, k) => colori[(k + i) % colori.length])}
                larghezza={i ? 320 : 640}
                altezza={i ? 320 : 480}
                className="absolute inset-0 size-full object-cover"
              />
            </span>
          ))
          : foto.map((f, i) => (
            <span key={i} className={cella(i)} style={{ backgroundColor: f.colore }}>
              <img src={f.src} alt={f.alt} lang={dir.tipo === "unsplash" ? "en" : undefined} decoding="async" className="absolute inset-0 size-full object-cover" />
            </span>
          ))}
      </span>
      <span id={`${id}-d`} className="flex min-h-8 items-center bg-carta px-2 py-1 text-base wrap-anywhere">
        {dir.desc}
      </span>
      {/* cinque in fila se la carta è larga, se no tre e due: un codice non va mai tagliato */}
      <span aria-hidden="true" className="@container block bg-carta forced-color-adjust-none">
        <span className="grid grid-cols-6 @min-[400px]:grid-cols-5">
          {colori.map((hex, i) => (
            <span
              key={i}
              className={cn("flex flex-col text-center text-base @min-[400px]:col-span-1", i < 3 ? "col-span-2" : "col-span-3")}
            >
              <span className="h-[56px] forced-color-adjust-none" style={{ backgroundColor: hex }} />
              <span className="leading-[2] uppercase">{hex}</span>
            </span>
          ))}
        </span>
      </span>
      <span id={`${id}-c`} className="sr-only">
        Colori: {dir.colori.map((c) => `${c.hex} ${c.nome}`).join(", ")}.{alt ? ` Prima immagine: ${alt}.` : ""}
      </span>
    </motion.label>
  )
}
