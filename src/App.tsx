import { Route, Routes } from 'react-router'
import Parola from '@/routes/Parola'
import Direzione from '@/routes/Direzione'
import Moodboard from '@/routes/Moodboard'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Parola />} />
      <Route path="/direzione" element={<Direzione />} />
      <Route path="/moodboard" element={<Moodboard />} />
    </Routes>
  )
}
