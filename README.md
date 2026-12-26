# Moodset

Scrivi una parola o un'emozione e ne esci con una moodboard: tre direzioni da confrontare, cinque immagini, cinque colori, un PNG 1920×1080.

**[Apri Moodset](https://moodset-prototipo.vercel.app)** · [Il progetto in breve](docs/progetto.md)

![La home di Moodset: la parola scritta diventa un manifesto costruttivista](docs/portfolio/02-manifesto.png)

Progetto universitario di UI/UX, pensato per graphic e brand designer junior all'inizio di un lavoro. Interfaccia in italiano.

## Cosa fa

| | |
|---|---|
| ![Tre direzioni a confronto](docs/portfolio/04-direzioni.jpg) | ![L'editor della moodboard](docs/portfolio/05-editor.jpg) |
| **Tre direzioni.** Google Gemini le propone, le foto arrivano da Unsplash. Se l'AI non risponde subentra un catalogo di 1982 foto. | **Un editor.** Blocca i pezzi che vuoi tenere e rimescola gli altri. Cambia colori, carica una tua foto, annulla, affina con una frase. |
| ![Quattro composizioni](docs/portfolio/06-composizioni.jpg) | ![Esportazione della palette](docs/portfolio/07-esporta.jpg) |
| **Quattro composizioni.** Griglia è aperta da subito. Ogni PNG diverso apre la successiva: Diagonale, Cuneo, Fascia. | **Esportazione.** PNG, codici colore, variabili CSS, SVG per Figma, `.ase` per Adobe e un link da condividere. |

- Il lavoro resta nel browser: ricaricando lo ritrovi. Nessun account ([privacy](docs/architettura.md#privacy)).
- Su un telefono l'editor non si apre: un link condiviso mostra la moodboard in sola lettura.
- `?essenziale` in fondo all'indirizzo toglie le animazioni.

## Avvio in locale

Serve Node 24.

```bash
git clone --depth 1 https://github.com/alessandro-bottone-design/moodset.git && cd moodset
npm install
npm run dev
```

Apri l'indirizzo che scrive Vite. Senza chiavi l'app usa il catalogo; per le direzioni con l'AI copia `.env.example` in `.env.local` e compila le due chiavi ([dove si prendono](docs/deploy.md#chiavi)).

`--depth 1` evita di scaricare tutta la cronologia. Il repository resta pesante per le foto in `archivio/`.

## Com'è fatta la cartella

| Percorso | Contenuto |
|---|---|
| `src/` | L'app: schermate in `routes/`, pezzi in `components/`, logica in `lib/` |
| `api/` | Le due funzioni su Vercel che parlano con Gemini e Unsplash |
| `public/foto/` | Le foto del catalogo |
| `tests/` | Test Playwright |
| `strumenti/` | Controllo delle regole di stile e script del catalogo |
| `docs/` | Documentazione |
| `archivio/` | La v1, le foto di lavoro, le prove grafiche, i documenti d'esame ([indice](archivio/README.md)) |

React 19, TypeScript, Vite, Tailwind v4, componenti shadcn/ui su Radix, Motion, React Router.

## Documentazione

| Documento | Per sapere |
|---|---|
| [Progetto](docs/progetto.md) | Problema, utente, scelte di design, percorso dalla v1 alla v3 |
| [Architettura](docs/architettura.md) | Come funziona il codice, cosa si salva, cosa esce dal browser |
| [Design system](docs/design-system.md) | Colori, tipografia, componenti, composizioni |
| [Sviluppo](docs/sviluppo.md) | Comandi, test, regole di stile, catalogo |
| [Deploy](docs/deploy.md) | Vercel, chiavi, limiti, come tornare indietro |
| [Decisioni](docs/decisioni.md) | Scelte valide oggi e problemi aperti |
| [Crediti delle foto](docs/crediti-foto.md) | Autore e licenza di ogni foto del catalogo |

## Diritti

- Le foto del catalogo vengono da Wikimedia Commons, indicate come CC0 o di pubblico dominio. In alcune si leggono marchi, che restano dei titolari.
- Le foto di Unsplash si caricano dai loro server, con il credito all'autore sulla tavola e nel PNG.
- `archivio/grafica/riferimenti-stile/` contiene immagini e font di terzi raccolti come ispirazione. **I diritti non sono verificati e con questo repository non si concede nessuna licenza d'uso su quei file.**
- Il codice non ha ancora una licenza.
