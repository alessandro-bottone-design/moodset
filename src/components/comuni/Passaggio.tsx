import { useState } from "react"
import { useLocation } from "react-router"
import { useMovimento } from "@/stato/useSchermata"
import "@/styles/manifesto.css"

/** Il taglio copre il cambio di schermata e se ne va in diagonale: prima il rosso, poi il nero (0,45 s). */
export function Passaggio() {
  const { pathname } = useLocation()
  const movimento = useMovimento()
  const [visto, setVisto] = useState(pathname)
  const [giro, setGiro] = useState(0)
  if (pathname !== visto) {
    setVisto(pathname)
    setGiro(movimento ? giro + 1 : 0)
  }
  if (!giro || !movimento) return null
  return (
    <div key={giro} aria-hidden="true" className="passaggio">
      {/* la fascia nera sta sotto, parte dopo e finisce per ultima: con lei il taglio si toglie */}
      <div className="bg-nero" onAnimationEnd={() => setGiro(0)} />
      <div className="bg-accento" />
    </div>
  )
}
