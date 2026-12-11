import { Route, Routes } from "react-router"
import Impianto from "@/components/Impianto"
import Parola from "@/routes/Parola"
import Direzione from "@/routes/Direzione"
import Moodboard from "@/routes/Moodboard"
import { MoodsetProvider } from "@/stato/MoodsetContext"

export default function App() {
  return (
    <MoodsetProvider>
      <Routes>
        <Route element={<Impianto />}>
          <Route path="/" element={<Parola />} />
          <Route path="/direzione" element={<Direzione />} />
          <Route path="/moodboard" element={<Moodboard />} />
          <Route path="*" element={<Parola />} />
        </Route>
      </Routes>
    </MoodsetProvider>
  )
}
