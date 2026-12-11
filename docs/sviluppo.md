# Moodset: sviluppo

Per lavorare sul codice. Come è fatta l'app: [architettura](architettura.md). Come si pubblica: [deploy](deploy.md).

## Requisiti

- **Node 24** e npm.
- Per rifare il catalogo (di solito non serve): Python 3, `cwebp`, `ffmpeg` e, su macOS, `sips`. Dettagli più sotto.

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm install` | Installa le dipendenze |
| `npm run dev` | Vite con ricarica automatica |
| `npm run build` | `tsc -b` e `vite build` in `dist/`. Se i tipi non tornano, la build si ferma |
| `npm run preview` | Serve `dist/` |
| `npm run lint` | `oxlint src scripts` (regole in `.oxlintrc.json`: hook di React e solo componenti nei file dei componenti) |
| `npm run check:slop` | Le regole di stile qui sotto |
| `npm test` | Test end-to-end Playwright in `tests/` (82 prove: flusso, parole difficili, download e quiz, rotte, `?essenziale`, tastiera, axe WCAG 2.2 AA, stile). Costruisce l'app e la serve con `vite preview` sulla porta 4317; due formati, 1440×900 e 375×812. Con `ALTRI_BROWSER=1 npm test` si aggiungono Firefox e WebKit (`npx playwright install firefox webkit`). Il rapporto è in `playwright-report/` |

Prima di consegnare: `npm run build && npm run check:slop && npm run lint && npm test`.

## Regole di stile e `check:slop`

Le regole servono a non far somigliare l'interfaccia a un template generico. Sono scritte come regole verificabili, e `scripts/check-slop.mjs` le controlla su `src/` e su `index.html`. Se trova una violazione esce con errore e stampa `file:riga: motivo`.

| Area | Regola |
|---|---|
| Spaziature | `--spacing` è 8 px e si usano solo i passi 0, 1, 2, 3, 4, 6, 8, 12 (cioè 0, 8, 16, 24, 32, 48, 64, 96 px). Niente valori frazionari (`p-0.5`), arbitrari (`p-[10px]`) né `px` letterali che non siano multipli di 8. Unica eccezione: bordi e contorni da 1 e 2 px |
| Colore | Una scala neutra (`carta`, `carta-2`, `grigio-1`, `grigio-2`, `grigio-3`, `nero`) e un solo accento, `accento` (#BE2419). L'accento è per l'azione principale e per lo stato selezionato. Niente gradienti, ombre (`shadow-`, `box-shadow`, `drop-shadow`), `blur`, glow, né esadecimali fuori dai token. Le palette generate per le moodboard sono contenuto dell'utente e non contano |
| Icone | Solo `lucide-react`, con `strokeWidth={1.5}`. Niente emoji né simboli usati come icona |
| Tipografia | Un solo font d'interfaccia, Archivo, nei pesi 400 e 700 (`font-normal`, `font-bold`). Niente `uppercase` né `text-transform`. I font sbloccabili del titolo (Oswald, Playfair Display, Space Mono) sono contenuto dell'utente e hanno un solo peso ciascuno |
| Forma | Raggio 0 e nessuna ombra: lo impone il tema in `styles/index.css` |

Quando serve un'eccezione motivata, si scrive `// slop-ok: motivo` sulla stessa riga (o in un commento CSS o JSX). Le eccezioni vengono contate: se se ne accumulano, qualcosa non va.

Nota: al momento di scrivere questa pagina lo script era ancora in lavorazione. L'elenco esatto dei controlli è quello in cima a `scripts/check-slop.mjs`: **se non coincide con la tabella, vale lo script**.

I token sono in `src/styles/index.css`, nel blocco `@theme`. I valori di colore sono ripetuti in `src/lib/token.ts` per il codice che disegna su canvas: se cambiano, vanno cambiati in entrambi.

## Aggiungere un componente shadcn

La configurazione è in `components.json` (stile `radix-vega`, icone `lucide`, alias `@/components/ui`).

1. `npx shadcn@latest add <nome>`. Il file arriva in `src/components/ui/`.
2. Aprirlo e togliere tutto ciò che il progetto vieta: ombre (`shadow-*`), raggi diversi da 0 (`rounded-*`), sfumature, `uppercase`, pesi diversi da 400 e 700 (`font-medium`, `font-semibold`), icone che non vengono da `lucide-react`.
3. Mettere `strokeWidth={1.5}` alle icone e usare misure della scala (`gap-2`, `p-3`…), non valori arbitrari.
4. Usare solo colori dei token (`bg-carta`, `border-nero`, `bg-accento`…) o le variabili shadcn già riscritte sui token (`bg-primary`, `text-foreground`…).
5. `npm run check:slop`, poi provare il componente con la tastiera.

Il tema shadcn è riscritto in `styles/index.css`: `--primary` è l'accento, `--background` è la carta, `--radius` è 0, `--destructive` è nero (l'errore si segnala con icona e grassetto, non con un secondo colore).

## Rifare il catalogo

Di solito non serve: il catalogo è già in `src/data/catalogo.json` e le foto in `public/foto/`. Questa parte serve se si vogliono aggiungere o cambiare foto.

Tutti gli script stanno in `strumenti/catalogo/script/` e si lanciano **dalla radice del progetto** con `python3 -I` (modalità isolata). Quelli che scaricano da internet vogliono davanti `SSL_CERT_FILE=/etc/ssl/cert.pem`. I percorsi sono definiti in `comune.py`:

| Cosa | Dove |
|---|---|
| `temi.txt`, `scelte/`, `catalogo.json` (metadati delle foto: autore, licenza, pagina) | `strumenti/catalogo/` |
| Originali, anteprime e candidati scaricati | `archivio/foto-lavoro/` |
| Le `.webp` pronte per il sito | `public/foto/` |
| Indice per l'app | `src/data/catalogo.json` |

Passaggi:

1. **Cercare i candidati** (una tantum per tema): `SSL_CERT_FILE=/etc/ssl/cert.pem python3 -I strumenti/catalogo/script/cerca.py <tema>` cerca su Wikimedia Commons foto CC0 o di pubblico dominio, scarta quelle con nomi sospetti (persone, loghi, mappe…). `cerca_ancora.py` aggiunge candidati ai temi deboli; `fogli.py` crea fogli numerati per sceglierle a vista (serve `ffmpeg`). Le scelte si scrivono in `scelte/<tema>.txt`.
2. **Preparare le foto**: `SSL_CERT_FILE=/etc/ssl/cert.pem python3 -I strumenti/catalogo/script/prepara.py 55` scarica le foto scelte (1280 px), le ritaglia in 4:3, le salva in WebP 760×570 in `public/foto/` con `cwebp` (qualità 55 qui) e calcola i colori. Riprende da dove era rimasto e scrive `strumenti/catalogo/catalogo.json`.
3. **Esportare**: `python3 -I strumenti/catalogo/script/esporta.py` scrive `src/data/catalogo.json`.
4. **Crediti**: `python3 -I strumenti/catalogo/script/crediti.py` riscrive `docs/design/crediti-foto.md` da `strumenti/catalogo/catalogo.json`.

**Attenzione, da completare:** `esporta.py` non parte dai metadati di `strumenti/catalogo/`. Legge l'indice (temi, parole, principali, colori) e l'ordine delle foto dal vecchio `archivio/v1-file-singolo/moodset.html` e li abbina ai file di `public/foto/` per hash. Serve a portare il catalogo della v1 nell'app; **non genera da solo l'indice per foto nuove**. Per aggiungere foto o parole oggi bisogna anche modificare a mano `src/data/catalogo.json`, oppure scrivere lo script che l'indice lo costruisce da `strumenti/catalogo/`. Lo script `incorpora.py` della v1, che faceva questo lavoro dentro `moodset.html`, non esiste più.

Dopo ogni modifica al catalogo: ricontrollare a vista volti e marchi nelle foto nuove, aggiornare i conteggi in [stato-progetto](progetto/stato-progetto.md) e nel README, e verificare che i file citati in `ids` esistano in `public/foto/` (lo script `esporta.py` stampa quanti ne mancano).

## Revisione con impeccable e taste-skill

Le due skill sono in `.claude/skills/` e sono strumenti di revisione, non dipendenze dell'app. Si usano da Claude Code aperto nella radice del progetto, con l'app in esecuzione (`npm run dev`).

- **impeccable**: `/impeccable audit` controlla accessibilità, prestazioni, tema e responsive; `/impeccable critique` dà una critica di design con una griglia di valutazione. Altri comandi (`polish`, `typeset`, `layout`…) sono elencati in `.claude/skills/impeccable/SKILL.md`.
- **design-taste-frontend** (taste-skill): ha script di controllo in `.claude/skills/design-taste-frontend/scripts/` (`gate.mjs`, `consistency.mjs`, `copy-lint.mjs` e altri). Le immagini di esempio della skill sono in `.gitignore` perché pesano 37 MB: si riscaricano dal repository della skill.

Come usarle bene: prima `npm run check:slop`, perché le regole meccaniche le prende lo script; poi la revisione con le skill per quello che uno script non vede (gerarchia, ritmo, testi). Le correzioni proposte vanno comunque lette: alcune suggeriscono ombre, maiuscolo o nuovi colori che le nostre regole vietano.
