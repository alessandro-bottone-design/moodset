import { useState } from "react"
import { Copy, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/** Porta l'indirizzo di Moodset al computer: copia o foglio di condivisione del telefono. */
export function CopiaLink() {
  const link = window.location.origin + "/"
  const [esito, setEsito] = useState<"" | "copiato" | "negato">("")

  async function copia() {
    try {
      await navigator.clipboard.writeText(link)
      setEsito("copiato")
    } catch {
      setEsito("negato")
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap gap-2">
        <Button type="button" className="flex-auto" onClick={copia}>
          <Copy className="size-3" strokeWidth={1.5} aria-hidden="true" />
          Copia il link
        </Button>
        {"share" in navigator && (
          <Button
            type="button"
            variant="secondary"
            className="flex-auto"
            // chi chiude il foglio senza scegliere fa fallire la promessa: non è un errore
            onClick={() => void navigator.share({ title: "Moodset", url: link }).catch(() => {})}
          >
            <Share2 className="size-3" strokeWidth={1.5} aria-hidden="true" />
            Condividi
          </Button>
        )}
      </div>
      <p role="status" className="m-0 text-base">
        {esito === "copiato" && "Link copiato. Incollalo nel browser del computer."}
        {esito === "negato" && "Non riesco a copiare: tieni premuto l'indirizzo qui sotto."}
      </p>
      {esito === "negato" && <Input readOnly aria-label="Indirizzo di Moodset" value={link} />}
    </div>
  )
}
