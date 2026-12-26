# Sviluppo

Per lavorare sul codice. Come è fatta l'app: [architettura](architettura.md). Come si pubblica: [deploy](deploy.md).

## Requisiti

- **Node 24** e npm.
- Per rifare il catalogo (di solito non serve): Python 3, `cwebp`, `ffmpeg` e, su macOS, `sips`. Dettagli più sotto.

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm install` | Installa le dipendenze |
| `npm run dev` | Vite con ricarica automatica e funzioni `api/` (legge `.env.local`) |
| `npm run build` | `tsc -b` e `vite build` in `dist/` |
| `npm run preview` | Serve `dist/`, senza funzioni `api/` |
| `npm run lint` | `oxlint` su `src`, `api` e lo script di controllo (regole in `.oxlintrc.json`). Tre avvisi noti |
| `npx tsc -p api` | Tipi delle funzioni |
| `npm run check:slop` | Regole di stile |
| `npm test` | Playwright in `tests/` |

Prima di consegnare: `npm run build && npx tsc -p api && npm run check:slop && npm run lint && npm test`.

## Test

`npm test` costruisce l'app, la serve con `vite preview` sulla porta 4317 e la prova con Chromium in tre profili: `desktop` (1440×900), `zoom` (320×256, solo rotte e flusso) e `telefono` (375×812 con tocco, solo `telefono.spec.ts`). Il rapporto è in `playwright-report/`.

- `ALTRI_BROWSER=1 npm test` aggiunge Firefox e WebKit (`npx playwright install firefox webkit`).
- `SENZA_BUILD=1` riusa la build; `PORTA` e `CARTELLA` permettono due esecuzioni insieme.
- Importate `test` da `tests/aiuti.ts`: fallisce su errori in console e risposte 4xx o 5xx.
- L'AI non si chiama mai: le richieste a `/api/**` sono intercettate. `tests/aiuti.ts` risponde «chiavi mancanti», così i test usano il catalogo.

## Regole di stile e `check:slop`

`strumenti/check-slop.mjs` controlla `src/` e `index.html` ed esce con errore indicando `file:riga: motivo`. Se la tabella non coincide con lo script, vale lo script.

| Area | Regola |
|---|---|
| Spaziature | `--spacing` è 8 px, passi 0, 1, 2, 3, 4, 6, 8, 12. Bordi e contorni: 0, 1, 2, 3, 4, 8, 12, 13, 16 px |
| Colore | Solo i token: carta, tavola, grigi caldi, nero, rosso. Niente gradienti, ombre, blur, veli |
| Icone | Solo `lucide-react` con `strokeWidth={1.5}`. Niente emoji o simboli come icone |
| Tipografia | Pesi 400 e 700. Archivo per il testo, Oswald 700 per titoli e pulsanti, maiuscolo ammesso |

Eccezioni con `// slop-ok: motivo` sulla stessa riga. Lo script le conta.

I token sono in `src/styles/index.css` (`@theme`) e ripetuti in `src/lib/token.ts` per il canvas: cambiateli in entrambi.

## Aggiungere un componente shadcn

1. `npx shadcn@latest add <nome>`: il file arriva in `src/components/ui/`.
2. Togliete ombre, raggi e pesi diversi da 400 e 700; icone solo lucide con `strokeWidth={1.5}`.
3. Usate i passi della scala e i colori dei token.
4. `npm run check:slop`, poi provatelo da tastiera.

Il tema shadcn è riscritto sui token in `styles/index.css`: `--primary` è il rosso, `--radius` è 0.

## Rifare il catalogo

Di solito non serve: il catalogo è già in `src/data/catalogo.json` e le foto in `public/foto/`. Questa parte serve se si vogliono aggiungere o cambiare foto.

Tutti gli script stanno in `strumenti/catalogo/script/` e si lanciano **dalla radice del progetto** con `python3 -I` (modalità isolata). Quelli che scaricano da internet vogliono davanti `SSL_CERT_FILE=/etc/ssl/cert.pem`. I percorsi sono definiti in `comune.py`:

| Cosa | Dove |
|---|---|
| `temi.txt`, `scelte/`, `catalogo.json` (metadati delle foto: autore, licenza, pagina) | `strumenti/catalogo/` |
| Originali, anteprime e candidati scaricati | `archivio/foto-catalogo/` |
| Le `.webp` pronte per il sito | `public/foto/` |
| Indice per l'app | `src/data/catalogo.json` |

Passaggi:

1. **Cercare i candidati** (una tantum per tema): `SSL_CERT_FILE=/etc/ssl/cert.pem python3 -I strumenti/catalogo/script/cerca.py <tema>` cerca su Wikimedia Commons foto CC0 o di pubblico dominio, scarta quelle con nomi sospetti (persone, loghi, mappe…). `cerca_ancora.py` aggiunge candidati ai temi deboli; `fogli.py` crea fogli numerati per sceglierle a vista (serve `ffmpeg`). Le scelte si scrivono in `scelte/<tema>.txt`.
2. **Preparare le foto**: `SSL_CERT_FILE=/etc/ssl/cert.pem python3 -I strumenti/catalogo/script/prepara.py 55` scarica le foto scelte (1280 px), le ritaglia in 4:3, le salva in WebP 760×570 in `public/foto/` con `cwebp` (qualità 55 qui) e calcola i colori. Riprende da dove era rimasto e scrive `strumenti/catalogo/catalogo.json`.
3. **Esportare**: `python3 -I strumenti/catalogo/script/esporta.py` scrive `src/data/catalogo.json`.
4. **Crediti**: `python3 -I strumenti/catalogo/script/crediti.py` riscrive `docs/crediti-foto.md` da `strumenti/catalogo/catalogo.json`.

**Attenzione, da completare:** `esporta.py` non parte dai metadati di `strumenti/catalogo/`. Legge l'indice (temi, parole, principali, colori) e l'ordine delle foto dal vecchio `archivio/v1/moodset.html` e li abbina ai file di `public/foto/` per hash. Le direzioni pronte già in `src/data/catalogo.json`, ritoccate a mano dopo la v1, restano come sono. Serve a portare il catalogo della v1 nell'app; **non genera da solo l'indice per foto nuove**. Per aggiungere foto o parole oggi bisogna anche modificare a mano `src/data/catalogo.json`, oppure scrivere lo script che l'indice lo costruisce da `strumenti/catalogo/`. Lo script `incorpora.py` della v1, che faceva questo lavoro dentro `moodset.html`, non esiste più.

Dopo ogni modifica al catalogo: ricontrollare a vista volti e marchi nelle foto nuove, aggiornare i conteggi nel README e in [architettura](architettura.md), e verificare che i file citati in `ids` esistano in `public/foto/` (lo script `esporta.py` stampa quanti ne mancano).

## Revisione con impeccable e taste-skill

Due skill di Claude Code usate per le revisioni, non dipendenze. Non sono nel repository: vanno installate in `.claude/skills/`. Si usano con l'app in esecuzione.

- **impeccable:** `/impeccable audit` (accessibilità, prestazioni, responsive) e `/impeccable critique` (critica di design).
- **design-taste-frontend:** script di controllo in `.claude/skills/design-taste-frontend/scripts/`.

Prima `npm run check:slop`, poi le skill per ciò che uno script non vede. Le proposte che violano il [design system](design-system.md) si scartano.
