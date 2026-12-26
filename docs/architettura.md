# Moodset: architettura

Com'è fatta l'app nella v3. I motivi delle scelte sono nel [registro delle decisioni](consegna/registro-decisioni.md), colori e misure nel [design system](design/design-system.md).

## Le tre rotte

| Rotta | File | Cosa fa |
|---|---|---|
| `/` | `routes/Parola.tsx` | Manifesto della parola, campo, quattro esempi, «Riprendi» e moodboard salvate |
| `/direzione` | `routes/Direzione.tsx` | Tre carte, «Altre 3», «Indietro», «Crea moodboard» in una barra in basso |
| `/moodboard` | `routes/Moodboard.tsx` | Editor. Con `?m=` o da una voce salvata passa prima da `components/ApriTavola.tsx` |

Una rotta sconosciuta mostra la home. `/direzione` e `/moodboard` senza lavoro in corso rimandano a `/`. `?essenziale` si conserva nei passaggi (`vai` nel contesto). A ogni cambio di schermata `useSchermata` aggiorna il titolo della pagina, torna in alto e sposta il focus sull'`h1`. `components/Impianto.tsx` è la cornice comune: «Vai al contenuto», area principale e taglio fra le schermate (`Passaggio`).

Su un telefono (tocco e lato corto dello schermo sotto 600 px, `lib/telefono.ts`) `App.tsx` non monta l'editor: mostra l'invito, oppure la moodboard di un link in sola lettura (`components/telefono/`). Lì la sessione salvata non si legge né si scrive.

## Struttura di `src/`

| Cartella | Contenuto |
|---|---|
| `routes/` | Le tre schermate |
| `components/` | `Tavola`, `Miniatura`, `Manifesto`, `Forma`, `CartaDirezione`, `ApriTavola`, `Passaggio`, `Caricamento`, `Messaggi`, `Sfida`, `Sblocchi`, `Illustrazione` |
| `components/editor/` | Barra in alto, pannello con le schede Pezzo, Composizione ed Esporta, Affina, messaggi, scorciatoie |
| `components/telefono/` | Invito e vista condivisa |
| `components/ui/` | Componenti shadcn: button, dialog, input, label, radio-group |
| `lib/` | Logica: catalogo, ricerca, direzioni, palette, tavola, composizioni, titolo, foto, esportazioni, storia, sessione, condividi, foto proprie, AI |
| `data/` | `catalogo.json`, `composizioni.json`, `quiz.ts`, `testi.ts` |
| `stato/` | Context, tipi, hook di schermata e movimento |
| `styles/` | `index.css` (token e tema), `manifesto.css`, `tavola.css` |

Fuori da `src/`: `api/` (funzioni Vercel) e `tests/`.

## Stato e salvataggio

Lo stato sta in `stato/MoodsetContext.tsx`: parola, riconoscimento, direzioni, scelta, tavola, pezzo selezionato, impronte dei PNG scaricati, quiz. Sopra la tavola c'è la storia (`lib/storia.ts`): al massimo 50 passi di annulla, e le modifiche continue (il trascinamento nel selettore colore) valgono un passo.

`lib/sessione.ts` scrive lo stato in `localStorage` 200 ms dopo ogni modifica e alla chiusura della pagina. Al riavvio controlla ogni campo e scarta ciò che non è valido. Annulla e ripeti restano in memoria: ricaricando si perdono. Il quiz riparte il giorno dopo.

## Le direzioni

1. **Prima ricerca:** `lib/ai.ts` chiama `GET /api/moodboard?parola=…` (parola normalizzata, massimo 40 caratteri, attesa massima 15 secondi). Arrivano tre direzioni con nome, frase, spiegazione, font, cinque colori, cinque foto Unsplash e una riserva.
2. **Riserva:** se la richiesta fallisce (chiavi mancanti, limite, errore, risposta incompleta) si usa il catalogo. Dopo 6 secondi di attesa compare «Usa il catalogo».
3. **«Altre 3»** e **«Affina»** sono `POST`. «Altre 3» passa i nomi già visti; «Affina» passa la frase (massimo 80 caratteri) e la direzione attuale.

Con il catalogo (`lib/ricerca.ts`, `lib/direzioni.ts`) la parola si normalizza e si cerca anche al singolare e al plurale, o spezzando una frase. Ci sono tre casi: 40 parole principali con direzioni scritte a mano; altre parole riconosciute, con le direzioni Chiara, Scura e Vivace; parole sconosciute, con disegni fatti dal codice e un avviso che lo dice. «Altre 3» fa fino a 5 giri.

Le chiavi di `parole` e `principali` si leggono con `Object.hasOwn`, così «constructor» o «__proto__» non leggono dal prototipo.

### Il catalogo: `src/data/catalogo.json`

| Chiave | Forma | Quanti |
|---|---|---|
| `temi` | Nomi dei temi | 83 |
| `parole` | `{ parola: [indici dei temi] }` | 1354 |
| `principali` | `{ parola: [[nome, descrizione, [5 indici di foto]] × 3] }` | 40 |
| `foto` | `[tema, testo alternativo, colori dominanti]` | 1982 |
| `ids` | id Wikimedia, cioè il file `public/foto/<id>.webp` | 1982 |

## La tavola

`lib/tavola.ts`: 5 immagini e 5 colori, ognuno con `bloccato`, più parola, direzione, composizione e font. Un'immagine è una foto del catalogo, un disegno, una foto Unsplash, una foto propria o un campo vuoto (il posto di una foto propria in un link).

- **Cambia** sostituisce il pezzo selezionato, **Rimescola** tutti quelli non bloccati. Le foto proprie restano. La foto Unsplash tolta torna in fondo alla riserva.
- **Geometrie:** `data/composizioni.json`, su base 1920×1080, lette da `lib/composizioni.ts`. Sono l'unica fonte per schermo e PNG: a schermo diventano `clip-path` (`lib/foto.ts`), sul canvas un tracciato di ritaglio.
- **Testi:** `lib/titolo.ts` misura titolo, codici colore, crediti e firma e restituisce le righe. Schermo (SVG) e PNG (canvas) disegnano le stesse.
- **Contatore:** `impronta(tavola)` riassume ciò che si vede nel file. Un PNG con un'impronta nuova apre la composizione successiva; bloccare un pezzo o riscaricare lo stesso file non conta.

`lib/esporta-png.ts` aspetta font e foto, disegna su canvas e scarica `moodboard-<parola>.png`. Lavora sulla tavola del momento del clic, un file alla volta; se una foto non arriva mostra «Riprova». Alle foto Unsplash chiede una larghezza adatta al riquadro; quelle del catalogo restano 760×570.

`lib/esporta-palette.ts` produce variabili CSS, SVG e file `.ase`. `lib/condividi.ts` tiene le ultime 10 moodboard salvate e costruisce il link: la tavola intera codificata nel parametro `m`, senza riserva e senza foto proprie, controllata campo per campo quando si riapre.

## API

| Funzione | Cosa fa |
|---|---|
| `api/moodboard.ts` | `GET` prima ricerca, `POST` «Altre 3» e «Affina». Chiede le direzioni a Gemini (`gemini-3.5-flash-lite` se non indicato), poi le foto a Unsplash. Scadenza interna 12 secondi |
| `api/scarica.ts` | Segnala a Unsplash il download di una foto. Accetta solo indirizzi `api.unsplash.com/photos/<id>/download` |

Le risposte riuscite della `GET` restano 24 ore nella rete di Vercel, più 24 ore in cui serve la copia vecchia mentre la rinnova (`Vercel-CDN-Cache-Control`). Ogni istanza tiene anche una memoria di un'ora. Gli errori non si conservano. Limiti e chiavi: [deploy](deploy.md).

In locale un plugin in `vite.config.ts` serve le funzioni durante `npm run dev`.

## Quiz

«Sfida del giorno» (`components/Sfida.tsx`, `lib/quiz.ts`, `data/quiz.ts`): 4 serie da 3 domande, scelte in base alla data, in un Dialog. Senza tempo né penalità. Non conta per le composizioni.

## Privacy

Nessun account, nessun cookie, nessuno strumento di statistica nel codice.

**Cosa resta nel browser**

| Dove | Cosa | Quando |
|---|---|---|
| `localStorage`, `moodset.sessione.v1` | Lavoro in corso, PNG contati, quiz | Sempre, in automatico |
| `localStorage`, `moodset.cronologia.v2` | Ultime 10 moodboard salvate | Con «Salva e condividi» |
| IndexedDB, `moodset` | Foto caricate da voi, ridotte a 1920 px e senza metadati (JPEG, PNG o WebP, fino a 25 MB) | Quando le caricate. All'avvio si eliminano quelle che nessuna tavola usa da più di un'ora |

Per cancellare tutto: cancellate i dati del sito dal browser.

**Cosa esce**

| A chi | Cosa |
|---|---|
| Funzioni su Vercel | La parola (nella prima ricerca sta nell'indirizzo), le richieste di «Altre 3» e «Affina» |
| Google Gemini | La parola; per «Altre 3» i nomi già visti; per «Affina» la vostra frase con nome, descrizione, ricerca, colori e font della direzione |
| Unsplash | Le ricerche in inglese scritte da Gemini, partite dalle funzioni; l'avviso di download per ogni foto del PNG; il browser scarica le foto direttamente dai suoi server |
| Chi riceve il link | La moodboard intera: parola, direzione, colori, blocchi, foto non personali |

Le foto proprie non vengono inviate: nel link diventano campi di colore, con un avviso. I termini d'uso dei dati di Google e Unsplash per queste chiavi non sono stati controllati: da fare prima di pubblicare.

## Accessibilità

Cosa è nel codice (cosa è stato provato: [verifica-finale](consegna/verifica-finale.md)).

- «Vai al contenuto», un `h1` per schermata con il focus al cambio rotta.
- Le direzioni sono radio in un `fieldset`, si sceglie cliccando tutta la carta.
- I pezzi della tavola sono pulsanti con `aria-pressed` e nome «Immagine N: descrizione» o «Colore N: #HEX nome», con «, bloccato». «Pezzo precedente» e «Pezzo successivo» li raggiungono anche dove sono piccoli.
- Errori e conferme in regioni `status` o `alert`.
- Scorciatoie Cmd/Ctrl+Z, con Maiusc o Ctrl+Y per ripetere, ferme nei campi di testo.
- Animazioni spente con «riduci movimento», con l'icona «Ferma animazioni» in home e con `?essenziale`.
- Conformità WCAG 2.2 AA completa: **non dichiarata**.
