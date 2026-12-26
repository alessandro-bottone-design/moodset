import { useEffect } from "react"
import { Forma } from "@/components/comuni/Forma"
import { CopiaLink } from "./CopiaLink"
import { Lettera } from "./Lettere"

/** Al telefono il tool non c'è: un manifesto e il modo di ritrovarlo al computer. */
export default function InvitoTelefono() {
  useEffect(() => {
    document.title = "Moodset funziona al computer"
  }, [])

  return (
    <main className="flex min-h-dvh flex-col landscape:flex-row">
      <div
        aria-hidden="true"
        className="grid min-h-12 flex-1 basis-0 grid-cols-4 grid-rows-[2fr_3fr_3fr] border-b-8 border-nero *:min-h-0 *:min-w-0 *:overflow-hidden landscape:sticky landscape:top-0 landscape:h-dvh landscape:self-start landscape:border-r-8 landscape:border-b-0"
      >
        <div><Forma tipo="cerchi" sfondo="nero" segno="rosso" /></div>
        <div><Forma tipo="righe" sfondo="carta" segno="rosso" /></div>
        <div><Forma tipo="punti" sfondo="nero" segno="rosso" /></div>
        <div><Forma tipo="quarto" sfondo="carta2" segno="nero" /></div>
        <div><Lettera segno="M" sfondo="rosso" inchiostro="carta" /></div>
        <div><Lettera segno="O" sfondo="nero" inchiostro="carta" /></div>
        <div><Lettera segno="O" sfondo="rosso" inchiostro="carta" /></div>
        <div><Lettera segno="D" sfondo="nero" inchiostro="carta" /></div>
        <div><Lettera segno="S" sfondo="carta" inchiostro="nero" /></div>
        <div><Lettera segno="E" sfondo="rosso" inchiostro="carta" /></div>
        <div><Lettera segno="T" sfondo="carta2" inchiostro="nero" /></div>
        <div><Forma tipo="freccia" sfondo="carta" segno="nero" /></div>
      </div>
      <div className="flex flex-col justify-center gap-2 px-3 py-3 landscape:w-1/2 landscape:gap-1 landscape:py-2">
        <h1 className="m-0 text-4xl landscape:text-3xl">Moodset funziona al computer</h1>
        <p className="m-0 text-base">
          Da una parola nascono tre direzioni: scegli la tua, sistemi foto e colori della moodboard e la scarichi in PNG.
        </p>
        <CopiaLink />
      </div>
    </main>
  )
}
