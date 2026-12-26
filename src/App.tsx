import { lazy, Suspense } from "react"
import { Route, Routes, useLocation, useSearchParams } from "react-router"
import { ErroreCaricamento } from "@/components/comuni/ErroreCaricamento"
import Impianto from "@/components/comuni/Impianto"
import { useTelefono } from "@/lib/telefono"
import Parola from "@/routes/Parola"
import { MoodsetProvider } from "@/stato/MoodsetContext"

const Direzione = lazy(() => import("@/routes/Direzione"))
const Moodboard = lazy(() => import("@/routes/Moodboard"))
const InvitoTelefono = lazy(() => import("@/components/telefono/InvitoTelefono"))
const VistaCondivisa = lazy(() => import("@/components/telefono/VistaCondivisa"))

/** Al telefono niente editor e niente MoodsetProvider: la sessione salvata non si tocca. */
function Telefono() {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const codice = params.get("m")
  return pathname === "/moodboard" && codice !== null ? <VistaCondivisa key={codice} codice={codice} /> : <InvitoTelefono />
}

export default function App() {
  if (useTelefono()) {
    return (
      <ErroreCaricamento>
        <Suspense>
          <Telefono />
        </Suspense>
      </ErroreCaricamento>
    )
  }
  return (
    <MoodsetProvider>
      <ErroreCaricamento>
        <Suspense>
          <Routes>
            <Route element={<Impianto />}>
              <Route path="/" element={<Parola />} />
              <Route path="/direzione" element={<Direzione />} />
              <Route path="/moodboard" element={<Moodboard />} />
              <Route path="*" element={<Parola />} />
            </Route>
          </Routes>
        </Suspense>
      </ErroreCaricamento>
    </MoodsetProvider>
  )
}
