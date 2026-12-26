# Moodset

Da una parola o un'emozione a una moodboard: tre direzioni da confrontare, cinque immagini, cinque colori, quattro composizioni e un PNG 1920×1080. Progetto universitario di UI/UX, percorso Creative utility. Testi e interfaccia in italiano.

- **App online:** https://moodset-prototipo.vercel.app. Mostra ancora la **v2**: la v3 descritta qui non è pubblicata (vedi [deploy](docs/deploy.md)).
- **Repository:** https://github.com/alessandro-bottone-design/moodset
- **Versione essenziale:** aggiungete `?essenziale` all'indirizzo. Toglie le animazioni, il resto non cambia.

## Cosa fa la v3

- Scrivete una parola: la home la compone come un manifesto e propone tre direzioni. Le cerca Google Gemini, con foto di Unsplash. Senza chiavi, o se la richiesta fallisce, rispondono le foto del catalogo.
- Nell'editor bloccate i pezzi che volete tenere, rimescolate gli altri, cambiate colori, caricate una vostra foto, annullate e ripetete, affinate con una frase.
- Esportate PNG, codici colore, variabili CSS, SVG per Figma e `.ase` per Adobe. Potete salvare la moodboard e condividerne il link.
- Parte aperta la composizione Griglia. Ogni PNG diverso apre la successiva: Diagonale, Cuneo, Fascia.
- Su un telefono l'editor non si apre: c'è un invito ad aprire il computer, e un link condiviso mostra la moodboard in sola lettura.

Il lavoro resta nel browser e si ritrova ricaricando. Cosa resta e cosa esce: [privacy](docs/architettura.md#privacy).

## Avvio in locale

Serve Node 24.

```bash
npm install
npm run dev
```

Aprite l'indirizzo che scrive Vite (di solito http://localhost:5173). `npm run dev` esegue anche le funzioni di `api/`, senza `vercel dev`.

Per le direzioni con l'AI copiate `.env.example` in `.env.local` (ignorato da git) e compilate:

| Variabile | A cosa serve |
|---|---|
| `GEMINI_API_KEY` | Genera le direzioni |
| `UNSPLASH_ACCESS_KEY` | Cerca le foto e segnala i download |
| `GEMINI_MODEL` | Facoltativa: cambia il modello Gemini |

Senza chiavi l'app funziona con il catalogo.

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Server di sviluppo, funzioni `api/` comprese |
| `npm run build` | `tsc -b` e build in `dist/` |
| `npm run preview` | Serve `dist/`. Senza funzioni `api/`: l'app usa il catalogo |
| `npm run lint` | `oxlint` su `src` e `scripts` |
| `npx tsc -p api` | Controllo dei tipi delle funzioni, che `npm run build` non copre |
| `npm run check:slop` | Regole di stile ([sviluppo](docs/sviluppo.md)) |
| `npm test` | Test Playwright e axe su Chromium: desktop, zoom 320×256, telefono emulato |

## Com'è fatta la cartella

| Percorso | Contenuto |
|---|---|
| `src/` | L'app: `routes/`, `components/` (con `editor/`, `telefono/`, `ui/`), logica in `lib/`, `stato/`, `data/`, `styles/` |
| `api/` | Le due funzioni Vercel: `moodboard.ts` e `scarica.ts`, con la logica in `_lib/` |
| `tests/` | Test Playwright |
| `public/foto/` | 1990 foto `.webp` del catalogo (1982 usate) |
| `scripts/` | `check-slop.mjs` |
| `docs/` | Documenti |
| `strumenti/catalogo/` | Script per rifare il catalogo: [README](strumenti/catalogo/README.md) |
| `archivio/` | Materiale fuori dall'app, comprese la v1 e le prove di interfaccia della v3: [README](archivio/README.md) |
| `vercel.json`, `.vercelignore` | Rewrite delle rotte; cosa non caricare su Vercel |

## Documenti

| Documento | Di cosa parla |
|---|---|
| [docs/architettura.md](docs/architettura.md) | Rotte, stato, direzioni, tavola, PNG, API, privacy |
| [docs/sviluppo.md](docs/sviluppo.md) | Requisiti, test, regole di stile, catalogo |
| [docs/deploy.md](docs/deploy.md) | Vercel, chiavi, limiti, cosa resta da fare |
| [docs/design/design-system.md](docs/design/design-system.md) | Token, componenti, composizioni, testi |
| [docs/consegna/registro-decisioni.md](docs/consegna/registro-decisioni.md) · [registro-bug.md](docs/consegna/registro-bug.md) | Decisioni e bug |
| [docs/consegna/verifica-finale.md](docs/consegna/verifica-finale.md) | Cosa è stato verificato e cosa no |
| [docs/consegna/demo.md](docs/consegna/demo.md) · [test-utenti.md](docs/consegna/test-utenti.md) · [prompt-log.md](docs/consegna/prompt-log.md) | Demo, test con un altro gruppo, richieste a Claude |
| [docs/portfolio/](docs/portfolio/) | Schermate ad alta risoluzione e 4 PNG di esempio |
| [docs/progetto/stato-progetto.md](docs/progetto/stato-progetto.md) · [flusso-schermate.md](docs/progetto/flusso-schermate.md) · [ricerca-ux.md](docs/progetto/ricerca-ux.md) | Stato, flusso, ricerca |
| [docs/design/riferimenti-stile.md](docs/design/riferimenti-stile.md) · [audit-figma.md](docs/design/audit-figma.md) · [crediti-foto.md](docs/design/crediti-foto.md) | Stile di partenza, audit Figma, crediti |

## Diritti e licenze

- Le foto del catalogo vengono da Wikimedia Commons, indicate come CC0 o di pubblico dominio: [crediti](docs/design/crediti-foto.md). In alcune si leggono marchi, che restano dei titolari.
- Le foto di Unsplash si caricano dai loro server, con il credito all'autore sulla tavola e nel PNG.
- `archivio/riferimenti-stile/` contiene immagini e font di terzi raccolti come ispirazione. **I diritti non sono verificati e con questo repository non si concede nessuna licenza d'uso su quei file.**
- `archivio/foto-lavoro/` contiene originali e candidati scaricati da Commons, comprese le foto scartate.
- Non c'è un file di licenza per il codice: da decidere.

## Da fare a mano

- Pubblicare la v3: [deploy](docs/deploy.md#cosa-resta-da-fare).
- Provare con un lettore di schermo e su un telefono vero.
- Test di 5 minuti con un altro gruppo e interviste.
- Completare i «da completare» del registro delle decisioni.
- Provare la [demo](docs/consegna/demo.md) con il cronometro.
- Rileggere le 9 domande nuove del quiz.
