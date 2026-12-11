# Moodset: architettura

Com'è fatta l'app oggi (v2). Per le scelte e i motivi vedi il [registro delle decisioni](consegna/registro-decisioni.md); per i colori e le misure il [design system](design/design-system.md).

## Le tre rotte

L'app ha tre schermate, una per rotta, dentro un'unica cornice (`components/Impianto.tsx`) che contiene il link «Vai al contenuto», i pulsanti «Versione essenziale» e «Ferma animazioni» e l'area principale.

| Rotta | File | Cosa fa |
|---|---|---|
| `/` | `routes/Parola.tsx` | Campo della parola, quattro esempi (calma, energia, nostalgia, lusso). Al clic carica il catalogo se non c'è ancora, riconosce la parola e passa a `/direzione` |
| `/direzione` | `routes/Direzione.tsx` | Tre direzioni, «Altre 3», «Indietro», «Crea moodboard». Senza scelta mostra un errore |
| `/moodboard` | `routes/Moodboard.tsx` | La tavola, Approva e Cambia, Scarica PNG, sblocchi e Sfida del giorno |

Una rotta sconosciuta mostra la prima schermata. Aprire `/direzione` o `/moodboard` direttamente (senza aver fatto il percorso) rimanda a `/` con `<Navigate replace>`, perché lo stato non c'è. Il cambio di rotta conserva `?essenziale` (funzione `vai` del contesto). A ogni cambio di schermata `useSchermata` aggiorna il titolo della pagina («Moodset: Direzione»), riporta lo scorrimento in alto e sposta il focus sull'`h1`; al primo caricamento il focus resta dov'è.

Per far funzionare gli indirizzi diretti su Vercel serve il rewrite in `vercel.json`: vedi [deploy](deploy.md).

## Stato: solo in memoria

Tutto lo stato sta in `stato/MoodsetContext.tsx`, un Context React, e vive finché la pagina resta aperta. Non si usano `localStorage`, `sessionStorage` né cookie: ricaricando si riparte da capo (è un vincolo del progetto, rimasto anche nella v2).

| Campo | Cosa tiene |
|---|---|
| `parola`, `ric` | La parola scritta e il suo riconoscimento |
| `giro`, `scelta` | Il gruppo di direzioni mostrato («Altre 3») e quella scelta |
| `tavola`, `sel` | La moodboard in lavorazione e il pezzo selezionato |
| `completate`, `scaricate` | Contatore degli sblocchi (parte da 3 su 4, come nella demo) e moodboard già scaricate |
| `font` | Font del titolo della tavola |
| `quiz` | Fase, domanda corrente, risposte giuste |

Fuori dallo stato, ma nel Context: il catalogo caricato, l'interruttore «Versione essenziale» (letto da `?essenziale`) e quello «Ferma animazioni». Il tipo `Stato` e il hook `useMoodset` sono in `stato/contesto.ts`.

## Struttura di `src/`

| Cartella | Contenuto |
|---|---|
| `routes/` | Le tre schermate |
| `components/` | `Tavola`, `CartaDirezione`, `Campione`, `Passi` (barra di avanzamento), `Sfida` (quiz), `Sblocchi`, `Illustrazione`, `Messaggi` (errori e stati annunciati), `Entra` (entrata dei blocchi), `Impianto` |
| `components/ui/` | Componenti shadcn: Button, Checkbox, Dialog, Input, Label, RadioGroup |
| `lib/` | Logica senza interfaccia: `catalogo`, `ricerca`, `direzioni`, `palette`, `tavola`, `esporta-png`, `foto`, `font`, `illustrazioni`, `quiz`, `token` |
| `data/` | `catalogo.json`, `quiz.ts` (12 domande), `testi.ts` |
| `stato/` | Context, tipi dello stato, hook per schermata e movimento |
| `styles/index.css` | Token, tema shadcn, classi della tavola |

## Il catalogo: `src/data/catalogo.json`

Un unico JSON, generato dal vecchio `moodset.html` con `strumenti/catalogo/script/esporta.py` (vedi [sviluppo](sviluppo.md)). Chiavi:

| Chiave | Forma | Quanti |
|---|---|---|
| `temi` | Elenco di nomi dei temi (agrumi, alba, auto…) | 83 |
| `parole` | `{ parola: [indici dei temi] }` | 1354 |
| `principali` | `{ parola: [[nome, descrizione, [5 indici di foto]] × 3] }` | 40 |
| `foto` | Per foto: `[indice del tema, testo alternativo, [[r, g, b, percentuale] × fino a 5]]` | 1982 |
| `ids` | `ids[n]` è l'id Wikimedia della foto `n`, cioè il file `public/foto/<id>.webp` | 1982 |

Gli «indici di foto» sono posizioni in `foto` e in `ids`, non id. All'avvio `lib/catalogo.ts` aggiunge `perTema`, l'elenco delle foto di ogni tema. Le foto in `public/foto/` sono 1990 perché 8 non sono usate dal catalogo.

## Riconoscere la parola (`lib/ricerca.ts`)

1. La parola si normalizza: minuscole, senza accenti, spazi puliti. Il campo accetta al massimo 40 caratteri.
2. Si cerca nel catalogo, provando anche singolare e plurale (scambio di vocale finale, «-chi/-ghi», «-che/-ghe»).
3. Se la frase intera non c'è, si spezza in parole (più lunghe di 2 lettere, senza articoli e preposizioni) e si tiene ciò che il catalogo riconosce. Allora la schermata 2 dice «Ho riconosciuto: …».
4. I temi delle parole riconosciute decidono da dove vengono le foto.

Il risultato (`Riconoscimento`) ha un `tipo`: `principale` (una delle 40 parole scritte a mano), `catalogo` (riconosciuta, direzioni calcolate) o `libera` (non nel catalogo).

Le chiavi di `parole` e `principali` si leggono sempre con `Object.hasOwn`: una parola come «constructor» o «__proto__» non deve pescare dal prototipo dell'oggetto. Era un bug della v1 ([registro bug](consegna/registro-bug.md)).

## Le direzioni (`lib/direzioni.ts`)

La funzione `direzioni(cat, ric, giro)` dipende solo dai suoi argomenti. Tre casi:

- **Principali** (primo giro): le 3 direzioni scritte a mano, con nome, frase e 5 foto.
- **Catalogo** (e giri successivi delle principali): Chiara, Scura e Vivace. Le foto dei temi riconosciuti si ordinano per luminosità media, per il contrario, o per intensità del colore. Si evitano i doppioni tra le tre e si limitano le foto dello stesso tema. La frase della direzione elenca i colori che spiegano il nome.
- **Libera**: tre composizioni con illustrazioni disegnate dal codice su canvas (`lib/illustrazioni.ts`, 8 soggetti). Colori e forme vengono dalle lettere della parola, non dal significato, e la schermata lo dice con un avviso.

«Altre 3» passa al gruppo successivo, fino a 5 giri (`GIRI`), poi torna al primo. I 5 colori di ogni direzione li sceglie `palette()` tra i colori dominanti delle foto: ben distinti tra loro, con nomi italiani.

Ogni direzione mostra anche un'anteprima di interfaccia (titolo, testo, pulsante) con colori presi dalla palette da `coloriAnteprima`, che garantisce 4,5:1 per il testo e 3:1 per il pulsante. Non entra nel PNG.

## La tavola e il PNG

`lib/tavola.ts` descrive la moodboard: 5 immagini e 5 colori, ognuno con un flag `ok` (approvato). Le coordinate dei pezzi sono su base 1920×1080 (`IMG`, `COL`) e servono sia all'anteprima sia al PNG, così le due composizioni coincidono.

- **Anteprima** (`components/Tavola.tsx`): un gruppo 16:9 in cui ogni pezzo è un `button` con `aria-pressed`, posizionato con variabili CSS in percentuale. Sotto i 40rem diventa una griglia a due colonne.
- **Approva**: segna o toglie l'approvazione del pezzo selezionato.
- **Cambia**: un pezzo approvato non cambia. Un colore sostituisce con uno diverso dai quattro altri, preso dalle foto. Una foto si sostituisce con un'altra dello stesso tema, senza doppioni, e i colori non approvati si ricalcolano. Un disegno passa al soggetto successivo.
- **Scarica PNG** (`lib/esporta-png.ts`): aspetta i font e le foto, disegna su un canvas 1920×1080 (carta di fondo, titolo, «Moodset», 5 immagini ritagliate come `object-fit: cover`, 5 campioni con codice e nome) e scarica il file `moodboard-<parola>.png`. La copia della tavola si fa al clic: un cambio di moodboard durante un download lento non mescola nome e contenuto. Mentre un PNG è in lavorazione un secondo clic dice di aspettare.
- **Contatore**: la prima volta che una moodboard si scarica, `completate` sale (massimo 4). Riscaricare la stessa non lo fa salire; un errore lo lascia fermo.
- **Errore simulato**: la casella «Strumento demo: simula un errore di download» fa fallire il prossimo download, per mostrare «Riprova».

Colori usati su canvas: `lib/token.ts` ripete carta, nero e accento, perché le classi Tailwind lì non arrivano. Vanno tenuti uguali ai token in `styles/index.css`.

## Quiz e sblocchi

- **Sfida del giorno** (`components/Sfida.tsx`, `lib/quiz.ts`, `data/quiz.ts`): 4 serie da 3 domande. La serie dipende dalla data locale (giorni dall'epoca, modulo 4), quindi cambia ogni giorno e ricomincia dopo quattro. Si svolge in un `Dialog` shadcn: scelta, conferma, spiegazione, avanti. Chiudere dopo una risposta passa alla domanda successiva; chiudere prima, riprende da dove si era. Niente tempo né penalità.
- **Sblocchi** (`components/Sblocchi.tsx`): quattro punti e il testo «N di 4 moodboard». Alla quarta compare la scelta del font del titolo della tavola. Archivo è il predefinito; Oswald, Playfair Display e Space Mono si sbloccano e si caricano solo in peso 700.

## Caricamento lazy

| Cosa | Quando arriva |
|---|---|
| Prima schermata | Subito; il catalogo parte a caricarsi in parallelo ma non la blocca |
| `catalogo.json` | `import()` dinamico in `lib/catalogo.ts`, una sola volta; se fallisce si può riprovare. Chi clicca prima che arrivi vede «Carico il catalogo di foto…» |
| Foto | File separati `/foto/<id>.webp`, richiesti solo per le direzioni e la tavola mostrate. Per il PNG `lib/foto.ts` le carica una volta e ne tiene in memoria al massimo 60 |
| Archivo 400 e 700 | Nel CSS dell'app |
| Oswald, Playfair, Space Mono | Solo quando si scelgono (`lib/font.ts`). Se non arrivano entro 2 secondi si usa il font di riserva |

Misure dell'11/12/2026 (bundle iniziale 169 KB gzip, catalogo 101 KB gzip, 7 richieste e 294 KB al primo caricamento): vedi [verifica-finale](consegna/verifica-finale.md#misure-v2-11-dicembre-2026). La v1 pesava 88 MB in un file.

## Accessibilità

Cosa è costruito nel codice. Cosa è stato provato è in [verifica-finale](consegna/verifica-finale.md).

- Link «Vai al contenuto», `main` con `id="principale"`, un `h1` per schermata che riceve il focus al cambio rotta.
- Le direzioni sono un gruppo di radio (`fieldset` con `legend`); la descrizione dei colori è letta nello stesso ordine di quella visibile (codice, poi nome), per WCAG 2.5.3.
- Errori e conferme vanno in regioni `role="status"` o `alert` (`components/Messaggi.tsx`).
- Focus visibile con contorno di 2 px. In modalità a colori forzati i punti pieni usano `CanvasText`.
- `useMovimento` spegne le animazioni con «riduci movimento» del sistema, con «Ferma animazioni» e nella versione essenziale. In quel caso il pulsante «Ferma animazioni» si nasconde.
- Il Dialog del quiz usa Radix: focus intrappolato e Esc per chiudere.
- Accessibilità WCAG 2.2 AA completa: **non dichiarata**, i controlli sono in verifica-finale.
