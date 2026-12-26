import { Component, type ReactNode } from "react"
import { Button } from "@/components/ui/button"

/** Il codice di una schermata può non arrivare (rete, pubblicazione nuova): senza questo la pagina resta bianca. */
export class ErroreCaricamento extends Component<{ children: ReactNode }, { fallito: boolean }> {
  state = { fallito: false }

  static getDerivedStateFromError() {
    return { fallito: true }
  }

  render() {
    if (!this.state.fallito) return this.props.children
    return (
      <main className="flex min-h-dvh items-center justify-center px-2 py-8">
        <div role="alert" className="flex w-full max-w-[640px] flex-col items-start gap-3 border-4 border-nero p-3 md:p-4">
          <h1 className="text-4xl md:text-5xl">Non riesco a caricare la pagina.</h1>
          {/* il lavoro è già in localStorage: ricaricando si riprende */}
          <Button type="button" onClick={() => window.location.reload()}>Ricarica</Button>
        </div>
      </main>
    )
  }
}
