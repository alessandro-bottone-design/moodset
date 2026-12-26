# MOODSET: verifica finale

La parte valida per la versione attuale è **Verifiche v3**. Le sezioni successive riguardano v2 e v1 e restano come storico: descrivono comportamenti che non ci sono più (nessun salvataggio, sblocco dei font, errore simulato).

## Verifiche v3

26 dicembre 2026, prove automatiche di Claude in locale. Non è un test con persone e la v3 non è online.

| Controllo | Esito |
|---|---|
| `npm test`, Chromium: desktop 1440×900, zoom 320×256, telefono emulato | **Superato:** 153 test passati. AI e Unsplash sempre simulati |
| axe, WCAG 2.2 AA, negli stati provati | **Superato:** nessuna violazione, con l'eccezione dichiarata in `tests/tastiera.spec.ts` per i pezzi piccoli della tavola a 320 px |
| Schermo e PNG a confronto | **Superato:** 24 casi (4 composizioni, parola di 1 e 40 caratteri, foto del catalogo, disegni, Unsplash finte), sotto le soglie del test (meno dell'1,5% di pixel molto diversi) |
| `tsc -b` e `vite build` | **Superato.** JS iniziale 120 KB gzip, CSS 10 KB, catalogo a parte 101 KB |
| `npx tsc -p api` | **Superato** |
| `npm run check:slop` | **Superato:** 75 file, 8 eccezioni `slop-ok` |
| `npm run lint` | **3 avvisi**, nessun errore (`Forma.tsx` due, `MoodsetContext.tsx` uno) |
| `ALTRI_BROWSER=1`, Firefox e WebKit (motore di Safari), senza finestra | **Superato:** 252 test passati, 8 saltati (percorsi con Tab, che in Safari dipendono dalle impostazioni di macOS). AI e Unsplash simulati |
| Gemini e Unsplash veri, in locale | **Parziale:** 5 richieste. 3 riuscite, 2 fallite per errore di Gemini (l'app è passata al catalogo). Dopo è stato aggiunto un nuovo tentativo automatico, provato con errori simulati. «Affina» non è stato provato con l'AI vera |
| Lettore di schermo | **Da fare** |
| Telefono vero | **Da fare** (solo emulato) |
| Gemini e Unsplash veri in produzione, cache di Vercel | **Da fare:** niente è pubblicato |
| Tempi e peso online | **Da fare** |
| Test con un altro gruppo, interviste, demo cronometrata | **Non fatti** |

## Storico v1 e v2

**Data:** 7 dicembre 2026 · **Chi:** Claude, con prove automatiche. Non è un test con persone.

**Ambiente:** macOS 27.2.1, Google Chrome 158 senza finestra, profilo temporaneo. File provato: `moodset.html` (88.260.791 byte). Salvo dove indicato, aperto da disco con la rete bloccata.

## Risultati

| Controllo | Cosa è stato fatto | Risultato |
|---|---|---|
| Offline | File aperto da disco, rete bloccata | **Superato**: percorso completo e PNG. Nessun font web caricato: restano quelli di sistema |
| «nostalgia» | 3 direzioni, scelta, moodboard | **Superato**: Pellicola, Lato B, Cameretta; 3 anteprime UI |
| Parola fuori catalogo («zorbo») | Avviso, «Altre 3», moodboard, Cambia, download | **Superato**: illustrazioni dal codice, avviso nelle schermate 2 e 3 |
| Errori di compilazione | Cerca a campo vuoto; Crea senza direzione | **Superato**: messaggio in entrambi i casi |
| Modifiche | Approva, Cambia su colore e immagine | **Superato**: l'elemento approvato non cambia; 5 immagini sempre diverse |
| PNG | File realmente scaricati | **Superato**: 1920×1080, 5 immagini e 5 colori |
| Errore di download | Errore simulato, poi «Riprova» | **Superato** |
| Cambio moodboard durante un download lento | Download rallentato, passaggio a «lusso» a metà | **Superato**: nome e colori del PNG sono della prima moodboard, con messaggio che lo dice |
| Sblocco font | Quarta moodboard scaricata | **Superato**: da 3/4 a 4/4, scelta tra 3 font **Superato** (11/12): da 3/4 a 4/4 al primo download, la stessa moodboard non fa salire il contatore, i 4 font si scelgono, sono caricati (`document.fonts`) e il PNG con Oswald è diverso da quello con Archivo. Il disegno del font nel PNG non è stato guardato a occhio |
| Quiz | Le 4 serie, spostando la data; senza risposta | **Superato**: 12 domande diverse, richiesta di scegliere, punteggio finale **Parziale** (11/12): superati 3 domande con spiegazione, richiesta di scegliere, Esc a metà con ripresa, esito finale. Il focus ora torna al pulsante (era un difetto, corretto) o al titolo dell'esito. Le 4 serie e il cambio di data non provati sulla v2 |
| Rotazione del quiz | Calcolo su 400 giorni | **Superato**: la serie cambia ogni giorno e ricomincia dopo 4 |
| Nessun salvataggio | localStorage, sessionStorage, cookie; ricarica | **Superato**: tutti vuoti, la pagina riparte da capo **Superato** (11/12): localStorage, sessionStorage e cookie vuoti dopo il percorso completo; la ricarica riparte da `/` |
| Risorse esterne | Richieste di rete | **Superato**: solo Google Fonts |
| Errori in console | Durante tutte le prove | Nessuno |
| Schermi stretti | 320, 768, 1440, 1920 px, 3 schermate | **Superato**: nessuno scorrimento orizzontale |
| Tastiera | Percorso completo, font e quiz, solo tasti | **Superato**: 44 tappe |
| Focus | Contorno in ogni tappa; posizione al cambio schermata | **Superato**: contorno sempre presente, elemento sempre visibile, focus sul titolo. Non misurato il contrasto del contorno |
| Contrasto dei testi | Calcolo sui testi visibili di schermate 1, 2, 3 con errore, quiz | **Superato**: minimo 4,59:1. Solo colori di sfondo pieni; non include testi dentro le immagini né bordi e icone |
| Contrasto delle anteprime | 20.404 palette, comprese quelle quasi bianche, quasi nere e grigie | **Superato**: testo almeno 4,51:1, pulsante sul fondo 3,00:1, scritta del pulsante 4,50:1 |
| Riduzione animazioni | Preferenza «riduci movimento» attivata nel browser | **Superato**: 0 animazioni in tutte le schermate, pulsante «Ferma animazioni» nascosto |
| Catalogo | 1354 parole, 5 giri di direzioni (20.310) | **Superato**: sempre 5 foto e 5 colori diversi; 0 doppioni, 0 foto senza descrizione **Parziale** (11/12): 1982 `id`, nessuno senza file in `public/foto/`; nessuna foto senza descrizione; le 40 parole principali hanno 5 foto distinte per direzione. Non rifatto il controllo su tutte le 1354 parole e i 5 giri |

### Attesa con rete rallentata
Server locale, senza compressione, cache disattivata.

| Rete simulata | Prima schermata | Tre direzioni (catalogo arrivato) |
|---|---|---|
| 50 Mbit/s | 0,3 s | 14,8 s |
| 20 Mbit/s | 0,5 s | 36,1 s |

Chi clicca subito legge «Carico il catalogo di foto…». GitHub Pages di norma comprime le pagine: con gzip il file passa da 88 a 67 MB, quindi l'attesa dovrebbe ridursi di circa un quarto. **È una stima, da misurare sul link vero.**

## Conteggio dei contenuti

La traccia scrive: «30-40 contenuti **al massimo**» per i generatori. Non dice cosa si conta.

| Cosa si conta | Quanti | Rispetto al massimo di 40 |
|---|---|---|
| Parole curate a mano | 40 | Dentro |
| Direzioni curate (3 per parola) | 120 | Oltre |
| Parole riconosciute in tutto | 1354 | Oltre |
| Foto incorporate | 1982 | Oltre |
| Domande del quiz | 12 | Dentro, se contate da sole |

Il catalogo è stato conservato. Il gruppo ha deciso di non chiedere chiarimenti: **l'ambiguità resta aperta**.

## Critica di design

Fatta da Claude sulle schermate del proprio lavoro: utile per trovare problemi, non sostituisce il test con persone.

### Corretti durante la verifica

| Problema | Correzione |
|---|---|
| Quasi tutte le anteprime UI avevano fondo nero, anche con palette miste | Fondo scuro solo se la palette è davvero scura |
| Le anteprime delle 3 schede non erano allineate | Spazio fisso per la descrizione |
| I campioni sulla moodboard avevano altezze diverse quando il nome andava a capo | Spazio fisso per codice e nome |

### Aperti: decidete voi

| Gravità | Problema | Proposta |
|---|---|---|
| **Alta** | Marchi leggibili in tutte e tre le direzioni di «nostalgia»: **POLAROID** (foto grande di Pellicola), stemma e targa sull'auto rossa, **Edison** e un'etichetta **Odeon** in Lato B, un piccolo logo sulla locomotiva di Cameretta. CC0 riguarda il diritto d'autore, non i marchi. Il controllo era affidato a Claude e non li ha fermati. **Le altre 1967 foto non sono state ricontrollate** | **Deciso il 7/12: per ora restano.** Per la demo, Cameretta ha il logo meno visibile |
| Media | Online le direzioni arrivano dopo diversi secondi | Aprire il link prima della demo; tenere pronto il file sul computer |
| Media | Con finestre alte meno di circa 840 px «Crea moodboard» resta sotto la parte visibile | Demo a schermo intero; oppure schede più compatte |
| Media | A 320 px le tre direzioni sono in colonna: si scorre molto prima di «Crea moodboard» | Pulsante fisso in basso su schermi stretti |
| Bassa | «Strumento demo: simula un errore di download» è visibile a chi prova il tool | Toglierlo prima del test, o spiegarlo |
| Bassa | L'anteprima UI ha lo stesso testo nelle tre schede | Usare la parola cercata come titolo |
| Bassa | 116 anteprime curate su 120 hanno fondo chiaro: il carattere scuro di una direzione si vede poco lì | Aggiungere una variante scura |
| Bassa | A 320 px «Ferma animazioni» copre buona parte della fascia geometrica | Pulsante più piccolo su schermi stretti |

## Collegamenti e pacchetto

| Controllo | Risultato (7 dicembre 2026) |
|---|---|
| Collegamenti tra i documenti | **Superato**: tutti puntano a file esistenti |
| Fonti esterne della ricerca e documentazione GitHub | **Rispondono tutte**. Controllata l'apertura, non è stato riletto il contenuto di ogni pagina |
| File Figma | L'indirizzo risponde, ma **la condivisione va controllata in finestra anonima** |
| Pagine Wikimedia delle foto | **Superato**: 1982 su 1982 esistono, stessa licenza e stesso indirizzo |
| `index.html` della cartella pubblicata | Identico byte per byte a `moodset.html` (v1; la cartella `github-pages/` non esiste più) |
| Contenuto del pacchetto | 4 file; nessun percorso del computer né nome del gruppo; nessun localStorage o sessionStorage; solo Google Fonts come risorsa esterna |

## Link pubblicato

Controllato il 7 dicembre 2026 su https://moodset-kappa.vercel.app.

| Controllo | Risultato |
|---|---|
| Apertura senza accessi | **Superato**: risposta 200 |
| File servito | Identico byte per byte a `moodset.html` |
| Compressione | Brotli: da 88,3 a 66,2 MB trasferiti |
| Cosa è esposto dal sito | Documenti, riferimenti e materiale di lavoro non raggiungibili dal sito (restano nel repository pubblico) |
| «nostalgia» nel browser | 3 direzioni con foto e anteprime entro 8 secondi, nessun errore in console |
| Download del PNG dal link | **Non provato** |

I tempi dipendono dalla rete: misurateli dal luogo della demo.

## Versione essenziale (10 dicembre 2026)

**Ambiente:** macOS, Google Chrome senza finestra, profilo temporaneo, rete bloccata, `moodset.html` da disco (88.262.382 byte). Prove automatiche di Claude, non un test con persone. **Non è ancora online:** il sito pubblicato è la versione del 7 dicembre, finché non fate un nuovo push.

| Controllo | Risultato |
|---|---|
| Versione completa dopo la modifica | **Superato**: pattern visibili, animazioni attive, nuovo pulsante accanto a «Ferma animazioni» |
| `?essenziale` | **Superato**: nessun pattern, 0 animazioni attive in schermata 1, 2 e 3, «Ferma» nascosto, interruttore premuto **Superato** (11/12): resta nell'indirizzo in tutte le schermate e nei ritorni indietro, 0 animazioni, PNG identico byte per byte a quello della versione completa |
| «Crea moodboard» a 1440×900 | **Superato**: visibile senza scorrere (bordo inferiore a 851 px) |
| Timbro, lama, schegge e taglio | **Superato**: nessuno compare con Approva, Cambia e allo sblocco (3 → 4 di 4); lo sblocco funziona |
| Percorso in essenziale | **Superato**: «nostalgia» e «zorbo» (con avviso), Altre 3, Approva, Cambia, download, quiz completo |
| PNG | **Superato**: stesso file (stesso hash) scaricato in essenziale, in completa e di nuovo in essenziale; 1920×1080 |
| Interruttore da tastiera | **Superato**: Tab lo raggiunge subito dopo «Vai al contenuto»; Invio e Spazio lo attivano e disattivano; il focus resta sul pulsante |
| «Riduci movimento» | **Superato**: «Ferma» resta nascosto come prima, l'interruttore funziona |
| 320, 768, 1920 px, completa ed essenziale | **Superato**: nessuno scorrimento orizzontale; i pulsanti non coprono il titolo. A 320 px i due pulsanti vanno su due righe e il primo copre un po' il pattern (versione completa) |
| Nessun salvataggio | **Superato**: localStorage, sessionStorage e cookie vuoti **Superato** (11/12): localStorage, sessionStorage e cookie vuoti dopo il percorso completo; la ricarica riparte da `/` |
| Console | Nessun errore |

**Modifica rispetto al piano:** il margine in alto resta di 70 px (110 px sotto i 480 px) anche con «riduci movimento», perché l'interruttore è sempre visibile. Prima in quel caso era di 40 px.

**Non provato:** lettore di schermo (come cambia l'annuncio dello stato dell'interruttore), altri browser, telefono vero, aggiornamento dell'indirizzo con `history.replaceState` da disco (se il browser lo rifiuta la pagina funziona lo stesso, ma `?essenziale` non resta nella barra).

## Pattern a moduli interi (10 dicembre 2026)

**Ambiente:** come sopra (Chrome senza finestra, rete bloccata, `moodset.html` da disco). Prove automatiche di Claude. **Non è ancora online** finché non fate un nuovo push.

| Controllo | Risultato |
|---|---|
| Nessun modulo tagliato, schermate 1 e 2, a 1920×1080, 1440×900, 1280×720, 1024×768, 901×800, 768×1024 e 390×844 | **Superato**: ogni modulo sta dentro il pattern (±1 px), è quadrato, il numero di moduli è righe × colonne e non avanza spazio a destra né in fondo |
| Lato del modulo | 180 px a 900, 1080 e 720 di altezza; 192 px a 768; a 390 px 78 e 125 px (striscia) |
| Stabilità | **Superato**: due misure a 1,5 s uguali; ridimensionando da 1440 a 1100 e ritorno il risultato torna uguale |
| Testo mai sotto 360 px (sopra 900 px) | **Superato**: il minimo trovato è 448 px a 1024 |
| Dalla versione essenziale alla completa | **Superato**: il pattern si ridisegna a moduli interi |
| «Riduci movimento» e console | **Superato**: nessun errore |
| Versione essenziale | **Superato**: la prova della sezione precedente ripetuta, tutto invariato |
| Controllo a occhio a 1440×900 e 390×844 | Moduli interi ai bordi |

**Prima versione scartata:** con l'altezza della sezione che decideva il lato del modulo, a 1280×720 nella schermata 2 la pagina oscillava tra due larghezze. Ora il lato dipende solo dall'altezza dello schermo.

**Resta così:** a 1024×768 la schermata 2 ha una sola colonna di moduli (192 px); sotto 900 px i due pulsanti in alto coprono una parte della striscia (era già così).

**Non provato:** altri browser, telefono vero, monitor con zoom.

## Controlli ancora aperti (v1)
- [ ] Lettore di schermo (VoiceOver o NVDA).
- [ ] Safari, Firefox, Edge.
- [ ] Telefono vero, con il tocco.
- [ ] Doppio clic sul file con il Wi-Fi spento, sul computer della demo.
- [ ] Spaziatura del testo aumentata e modalità a contrasto elevato.
- [ ] Conformità WCAG 2.2 AA completa: qui sono stati controllati solo i punti in tabella.
- [ ] Link in finestra anonima, da un altro computer e da telefono, compreso il download ([passaggi](../deploy.md)).
- [ ] Condivisione del file Figma.
- [ ] Rilettura delle 9 domande nuove del quiz.
- [ ] Test di 5 minuti con un altro gruppo: [test-utenti.md](test-utenti.md).
- [ ] Demo cronometrata: [demo.md](demo.md).

## Verifiche v2

Dopo la migrazione a React. La colonna «Esito» contiene solo ciò che è stato controllato davvero (11 dicembre 2026, prove automatiche di Claude). Le caselle vuote non sono state verificate: restano da fare a mano.

**Ambiente:** macOS 27.2, Playwright 1.66 con Chromium (headless shell 1259), anche con viewport 375×812 con tocco, e WebKit; indirizzo `http://localhost:4317`, cioè `vite preview` sulla build di produzione (nessuna prova online). Firefox installato ma non avviabile in questo ambiente (errore del browser all'avvio): non provato. Le prove sono in `tests/` e si lanciano con `npm test` (con `ALTRI_BROWSER=1 npm test` si aggiungono Firefox e WebKit).

| Controllo | Cosa fare | Esito |
|---|---|---|
| Build e tipi | `npm run build` | **Superato** (11/12): build senza errori |
| Lint | `npm run lint` | **Superato** (11/12): nessun avviso |
| Regole di stile | `npm run check:slop`: nessuna violazione, eccezioni `slop-ok` contate e giustificate | **Superato** (11/12): 40 file, 2 eccezioni `slop-ok`, entrambe in `src/lib/palette.ts` (nero e bianco di ripiego per il contrasto dei colori generati: dati, non interfaccia) |
| Test automatici | `npx playwright test`: flusso con «nostalgia», parola fuori catalogo, PNG scaricato 1920×1080, quiz, sblocco alla 4ª, errore simulato | **Superato** (11/12): 82 prove (41 × 2 formati, 1440×900 e 375×812) in Chromium; su WebKit 39 passate e 2 saltate (vedi «Tastiera e focus»). Nessun errore in console e nessuna richiesta 4xx o fallita in nessuna prova |
| Accessibilità automatica | Test con axe per WCAG 2.2 AA sulle tre rotte | **Superato** (11/12): axe con wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa: 0 violazioni sulle 3 schermate (anche con errori, elemento selezionato e approvato, font sbloccati) e sul dialog del quiz (domanda, spiegazione, fine). Axe non sostituisce il lettore di schermo |
| Peso e tempi | Dimensione del bundle iniziale; tempo per vedere le direzioni da rete veloce e lenta (v1: 14,8 s a 50 Mbit/s con il file da 88 MB) | **Superato** (11/12), misure nella sezione sotto. In locale le 3 direzioni sono pronte in 0,1-0,15 s anche con rete simulata a 50 e 20 Mbit/s (v1: 14,8 s a 50 Mbit/s); non misurato online |
| Rotte | `/direzione` e `/moodboard` aperti direttamente rimandano a `/`; ricaricare una rotta non dà 404 (anche online) | **Superato in locale** (11/12): `/direzione` e `/moodboard` aperti direttamente e la ricarica su `/moodboard` portano a `/` (anche con `?essenziale`); una rotta sconosciuta mostra la prima schermata. Il rewrite online non è stato provato |
| `?essenziale` | Resta nell'indirizzo cambiando schermata; niente animazioni; il PNG è identico a quello della versione completa | **Superato** (11/12): resta nell'indirizzo in tutte le schermate e nei ritorni indietro, 0 animazioni, PNG identico byte per byte a quello della versione completa |
| Parole difficili | «constructor», «toString», «__proto__», una frase con più parole, parola con accento, plurale, parola fuori catalogo | **Parziale** (11/12): superati «constructor», «__proto__», «toString», «hasOwnProperty», una frase con più parole, «Città» (accento), parola fuori catalogo, parola vuota e solo spazi. Plurale non provato a parte |
| Catalogo | Ricontrollo su tutte le parole: sempre 5 foto e 5 colori, nessun doppione, nessuna foto senza descrizione, nessun `id` senza file in `public/foto/` | **Parziale** (11/12): 1982 `id`, nessuno senza file in `public/foto/`; nessuna foto senza descrizione; le 40 parole principali hanno 5 foto distinte per direzione. Non rifatto il controllo su tutte le 1354 parole e i 5 giri |
| Download | PNG con nome corretto; cambio di moodboard durante un download lento; errore simulato e «Riprova» | **Parziale** (11/12): nome corretto (`moodboard-nostalgia.png`), PNG 1920×1080 letto dall'intestazione, errore simulato e «Riprova» superati. Cambio di moodboard durante un download lento non rifatto sulla v2 |
| Sblocco font | Quarta moodboard: Oswald, Playfair Display e Space Mono compaiono sul titolo, anche nel PNG | **Superato** (11/12): da 3/4 a 4/4 al primo download, la stessa moodboard non fa salire il contatore, i 4 font si scelgono, sono caricati (`document.fonts`) e il PNG con Oswald è diverso da quello con Archivo. Il disegno del font nel PNG non è stato guardato a occhio |
| Quiz | Le 4 serie, cambio di data, chiusura a metà con Esc, ripresa | **Parziale** (11/12): superati 3 domande con spiegazione, richiesta di scegliere, Esc a metà con ripresa, esito finale. Il focus ora torna al pulsante (era un difetto, corretto) o al titolo dell'esito. Le 4 serie e il cambio di data non provati sulla v2 |
| Nessun salvataggio | localStorage, sessionStorage e cookie vuoti; ricaricando si riparte da capo | **Superato** (11/12): localStorage, sessionStorage e cookie vuoti dopo il percorso completo; la ricarica riparte da `/` |
| Tastiera e focus | Percorso completo solo da tastiera; focus sul titolo al cambio rotta; contorno sempre visibile | **Superato in Chromium** (11/12): percorso completo da tastiera fino al PNG, focus sull'h1 a ogni cambio schermata, titolo della pagina aggiornato, contorno del focus di almeno 2 px. Su WebKit non provato: Tab salta link e pulsanti secondo le impostazioni di macOS, serve Alt+Tab (da provare a mano in Safari) |
| Riduci movimento | 0 animazioni; il pulsante «Ferma animazioni» non compare | **Superato** (11/12): con la preferenza di sistema 0 animazioni in tutte le schermate e nessun pulsante «Ferma animazioni»; senza preferenza, «Ferma animazioni» spegne le animazioni |
| Schermi | 320, 375, 768, 1440, 1920 px: nessuno scorrimento orizzontale; tavola leggibile sotto 40 rem | **Parziale** (11/12): nessuno scorrimento orizzontale a 320, 375, 1280 e 1440 px; sotto 40 rem la tavola passa alla griglia a due colonne e il testo dei colori resta dentro il riquadro. 768 e 1920 px non provati |
| Contrasto | Testi e bordi sui token nuovi (carta, grigi, accento); testi sui grigi in particolare | **Parziale** (11/12): axe non rileva violazioni di contrasto sugli stati provati. I rapporti dei token (carta, grigi, accento) non sono stati calcolati a parte |
| Lettore di schermo | VoiceOver o NVDA: direzioni (radio), tavola (pulsanti con stato), annunci di errori e conferme | |
| Altri browser e telefono | Safari, Firefox, Edge; telefono vero con il tocco | **Parziale** (11/12): WebKit (Playwright) 39 prove passate, 2 saltate. Firefox non avviabile in questo ambiente. Safari, Edge e telefono vero non provati |
| Produzione | La checklist in finestra anonima di [deploy](../deploy.md) | |
| Marchi nelle foto | Aperto dalla v1: le altre foto non sono state ricontrollate | |

### Misure v2 (11 dicembre 2026)

Build di produzione, servita da `vite preview` (con compressione), cache disattivata, Chromium 1440×900.

| Cosa | Misura |
|---|---|
| Bundle iniziale (JS + CSS, gzip) | **169,3 KB**: `index` JS 162,3 KB, CSS 6,6 KB, runtime 0,4 KB (non compressi: 498 KB + 29 KB) |
| Catalogo (caricato in parallelo, fuori dal bundle iniziale) | 273 KB non compressi, 101 KB gzip (`src/data/catalogo.json`: 277 KB) |
| Foto | 1982 file in `public/foto/` (68 MB in tutto), mai caricate insieme: 3 per le direzioni, 5 per la tavola |
| Primo caricamento di `/` | **7 richieste, 294 KB trasferiti**: pagina, JS, runtime, CSS, catalogo, font Archivo 400 e 700. Pronto (rete ferma) in circa 0,55 s in locale |
| Dopo il clic su «nostalgia» | altre 3 richieste (3 foto); le 3 direzioni sono complete in 94 ms (rete libera), 146 ms (50 Mbit/s), 145 ms (20 Mbit/s) |

Le prove sono in locale: i tempi online dipendono dalla rete e dal CDN e non sono stati misurati.
