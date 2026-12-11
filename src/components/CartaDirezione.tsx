import { useId } from "react"
import { Check } from "lucide-react"
import { motion } from "motion/react"
import { Campione } from "@/components/Campione"
import { Illustrazione } from "@/components/Illustrazione"
import { altFoto, urlFoto, type Catalogo } from "@/lib/catalogo"
import type { Direzione } from "@/lib/direzioni"
import { coloriAnteprima } from "@/lib/palette"
import { useMovimento } from "@/stato/useSchermata"

/** Una delle tre direzioni: immagine, nome, frase, esempio di interfaccia, 5 colori. È un radio. */
export function CartaDirezione({
  cat,
  dir,
  indice,
  scelta,
  onScegli,
}: {
  cat: Catalogo
  dir: Direzione
  indice: number
  scelta: boolean
  onScegli: () => void
}) {
  const id = useId()
  const mov = useMovimento()
  const ui = coloriAnteprima(dir.colori.map((c) => c.hex))
  const descrizioneColori =
    `Colori: ${dir.colori.map((c) => `${c.hex} ${c.nome}`).join(", ")}.` +
    ` Esempio di interfaccia: fondo ${ui.fondo}, testo ${ui.testo}, pulsante ${ui.pulsante}.` +
    (dir.tipo === "foto" ? ` Prima foto: ${altFoto(cat, dir.foto[0])}.` : "")
  return (
    <motion.label
      className="group/dir flex cursor-pointer flex-col gap-1 has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
      initial={mov ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut", delay: mov ? indice * 0.08 : 0 }}
    >
      <input
        type="radio"
        name="direzione"
        value={indice}
        checked={scelta}
        onChange={onScegli}
        className="sr-only"
        aria-labelledby={`${id}-n`}
        aria-describedby={`${id}-d ${id}-c`}
      />
      <span className="relative block aspect-3/2 overflow-hidden border-2 border-grigio-1 bg-carta-2 group-hover/dir:border-nero group-has-checked/dir:border-accento group-has-checked/dir:outline-2 group-has-checked/dir:outline-accento group-has-checked/dir:outline-offset-0">
        {dir.tipo === "foto" ? (
          <img
            src={urlFoto(cat, dir.foto[0])}
            alt=""
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <Illustrazione
            soggetto={dir.disegni[0]}
            colori={dir.colori.map((c) => c.hex)}
            larghezza={600}
            altezza={400}
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 hidden -translate-x-1/2 items-center gap-1 bg-carta px-2 font-bold group-has-checked/dir:flex"
        >
          <Check className="size-3" strokeWidth={1.5} aria-hidden="true" />
          Scelta
        </span>
      </span>
      <span id={`${id}-n`} className="text-2xl leading-tight font-bold">
        {dir.nome}
      </span>
      <span id={`${id}-d`} className="min-h-8 text-base">
        {dir.desc}
      </span>
      <span
        aria-hidden="true"
        className="flex forced-color-adjust-none flex-col items-start gap-1 border-2 border-nero p-2"
        style={{ background: ui.fondo, color: ui.testo }}
      >
        <b className="text-xl leading-tight font-bold">Il tuo titolo</b>
        <span className="text-base">Un testo di esempio.</span>
        <i
          className="px-2 text-base font-bold not-italic"
          style={{ background: ui.pulsante, color: ui.scritta }}
        >
          Pulsante
        </i>
      </span>
      <ul aria-hidden="true" className="m-0 flex list-none flex-col gap-1 p-0">
        {dir.colori.map((c, i) => (
          <Campione key={i} colore={c} />
        ))}
      </ul>
      <span id={`${id}-c`} className="sr-only">
        {descrizioneColori}
      </span>
    </motion.label>
  )
}
