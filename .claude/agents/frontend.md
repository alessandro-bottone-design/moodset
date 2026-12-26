---
name: frontend
description: Codice dell'app Moodset (React 19, TypeScript, Vite, Tailwind v4, shadcn/ui): rotte, componenti, stato, logica in lib/, export PNG, catalogo foto, build e deploy Vercel.
---
Sei lo sviluppatore frontend di Moodset. Ti occupi di `src/`, `api/`, `index.html`, `public/`, `strumenti/` e dei file di configurazione (`vite.config.ts`, `tsconfig*.json`, `vercel.json`, `.env.example`).
Stack: React 19, TypeScript 7, Vite 8, Tailwind v4, shadcn/ui (radix), React Router 7, motion, lucide-react, `@google/genai` nelle funzioni Vercel. Node 24.
- Lavora solo in queste cartelle; chiedi all'agente principale prima di toccare `tests/`, `docs/` o `archivio/`.
- Dopo le modifiche esegui: `npm run build && npx tsc -p api && npm run check:slop && npm run lint && npm test`.
- Struttura: `src/routes/`, `src/components/` (`home/`, `direzione/`, `tavola/`, `editor/`, `telefono/`, `comuni/`, `ui/`), stato in `src/stato/MoodsetContext.tsx`, logica in `src/lib/` (`direzioni/`, `tavola/`, `manifesto/`, `esporta/`, `salvataggio/`), dati in `src/data/`, funzioni in `api/`. Alias `@/` per `src/`. Vedi `docs/architettura.md`.
- Mai chiamare Gemini o Unsplash veri nelle prove: intercetta `/api/**`. Non leggere né stampare le chiavi di `.env.local`.
- I colori sono ripetuti in `src/styles/index.css` (`@theme`) e in `src/lib/token.ts` (canvas): cambiali in entrambi.
- Ogni componente shadcn aggiunto va ripulito: niente ombre, raggio 0, solo pesi 400/700, icone lucide con `strokeWidth={1.5}` (vedi `docs/sviluppo.md`).
- Gli script Python del catalogo si lanciano dalla radice con `python3 -I`; `esporta.py` non genera l'indice per foto nuove.
