# Moodset

Da una parola o un'emozione a una moodboard: tre direzioni da confrontare, cinque immagini, cinque colori e un PNG 1920×1080. Progetto universitario di UI/UX, percorso Creative utility. Testi e interfaccia in italiano.

- **App:** https://moodset-prototipo.vercel.app (dopo il deploy della v2; vedi [deploy](docs/deploy.md))
- **Repository:** https://github.com/alessandro-bottone-design/moodset
- **Versione essenziale:** aggiungete `?essenziale` all'indirizzo, oppure usate il pulsante «Versione essenziale» in alto a destra. Toglie le animazioni; il resto non cambia.

La v1 era un unico `moodset.html` da 88 MB con le foto incorporate. Ora è un'app Vite + React 19 + TypeScript + Tailwind v4 + shadcn/ui, e le foto sono file separati che arrivano solo quando servono. La v1 resta in [archivio/v1-file-singolo](archivio/v1-file-singolo/) e nel tag git `v1-file-singolo`. Perché abbiamo cambiato: [registro delle decisioni](docs/consegna/registro-decisioni.md).

## Avvio in locale

Serve Node 24.

```bash
npm install
npm run dev
```

Poi aprite l'indirizzo che scrive Vite (di solito http://localhost:5173).

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Server di sviluppo |
| `npm run build` | Controllo dei tipi (`tsc -b`) e build in `dist/` |
| `npm run preview` | Serve `dist/` in locale, per provare la build |
| `npm run lint` | `oxlint` su `src` e `scripts` |
| `npm run check:slop` | Controlli sulle regole di stile (spaziature, colori, icone, tipografia). Dettagli in [sviluppo](docs/sviluppo.md) |
| `npx playwright test` | Test del flusso e controlli di accessibilità con axe. Un `npm test` non c'è ancora nel `package.json`: da verificare |

## Com'è fatta la cartella

| Percorso | Contenuto |
|---|---|
| `src/` | L'app: rotte, componenti, logica in `lib/`, stato in `stato/`, dati in `data/`, token in `styles/index.css` |
| `public/foto/` | 1990 foto `.webp` (1982 usate dal catalogo), una per id di Wikimedia Commons |
| `scripts/` | `check-slop.mjs`, il controllo delle regole di stile |
| `docs/` | Tutti i documenti (vedi sotto) |
| `strumenti/catalogo/` | Script Python e liste per rifare il catalogo: [README](strumenti/catalogo/README.md) |
| `archivio/` | Materiale che non serve all'app: v1, foto di lavoro, riferimenti di stile: [README](archivio/README.md) |
| `.claude/skills/` | Le skill di revisione impeccable e taste-skill, usate come strumenti e non come dipendenze |
| `vercel.json`, `.vercelignore` | Rewrite per le rotte dell'app; cosa non caricare su Vercel |

## Documenti

| Documento | Di cosa parla |
|---|---|
| [docs/architettura.md](docs/architettura.md) | Come funziona l'app: rotte, stato, catalogo, tavola, PNG, quiz |
| [docs/sviluppo.md](docs/sviluppo.md) | Requisiti, regole di stile, componenti, rifare il catalogo, revisioni |
| [docs/deploy.md](docs/deploy.md) | GitHub, Vercel, checklist e problemi frequenti |
| [docs/consegna/prompt-log.md](docs/consegna/prompt-log.md) | Le richieste fatte a Claude |
| [docs/consegna/registro-decisioni.md](docs/consegna/registro-decisioni.md) | Decisioni, errori di Claude, librerie scartate |
| [docs/consegna/registro-bug.md](docs/consegna/registro-bug.md) | Bug corretti e aperti |
| [docs/consegna/verifica-finale.md](docs/consegna/verifica-finale.md) | Verifiche fatte sulla v1 e da fare sulla v2 |
| [docs/consegna/demo.md](docs/consegna/demo.md) · [test-utenti.md](docs/consegna/test-utenti.md) | Scaletta della demo e del test con un altro gruppo |
| [docs/progetto/stato-progetto.md](docs/progetto/stato-progetto.md) | A che punto siamo, vincoli, contenuti |
| [docs/progetto/flusso-schermate.md](docs/progetto/flusso-schermate.md) · [ricerca-ux.md](docs/progetto/ricerca-ux.md) | Flusso e ricerca |
| [docs/design/design-system.md](docs/design/design-system.md) | Token, tipografia, componenti, testi |
| [docs/design/riferimenti-stile.md](docs/design/riferimenti-stile.md) · [audit-figma.md](docs/design/audit-figma.md) · [crediti-foto.md](docs/design/crediti-foto.md) | Stile di partenza, audit Figma, crediti delle foto |

## Diritti e licenze

- Le foto del catalogo vengono da Wikimedia Commons e sono indicate come CC0 o di pubblico dominio. Autori e pagine sono nei [crediti](docs/design/crediti-foto.md). In alcune si leggono marchi, che restano dei rispettivi titolari.
- `archivio/riferimenti-stile/` contiene immagini e font di terzi raccolti come ispirazione. **I diritti non sono verificati e con questo repository non si concede nessuna licenza d'uso su quei file.**
- `archivio/foto-lavoro/` contiene originali, anteprime e candidati scaricati da Commons, comprese le foto scartate.
- Non c'è un file di licenza per il codice: da decidere.

## Da fare a mano

- Deploy della v2 e compilazione di «Ultima pubblicazione» in [docs/deploy.md](docs/deploy.md).
- Controllo del link di produzione in finestra anonima, da un altro computer e da telefono, con la checklist del deploy.
- Le verifiche della sezione v2 di [verifica-finale.md](docs/consegna/verifica-finale.md): nessun esito è ancora stato registrato.
- Test di 5 minuti con un altro gruppo e compilazione della griglia.
- Completare i «da completare» del registro delle decisioni.
- Provare la demo di 3 minuti (la scaletta è da aggiornare al nuovo stile grafico).
- Rileggere le 9 domande nuove del quiz.
- Provare l'app con un lettore di schermo, un altro browser e un telefono vero.
- Decidere se togliere dalla vista di chi prova l'app la casella «simula un errore di download».
