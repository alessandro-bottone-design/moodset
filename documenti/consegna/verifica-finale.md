# MOODSET: verifica finale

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
| Sblocco font | Quarta moodboard scaricata | **Superato**: da 3/4 a 4/4, scelta tra 3 font |
| Quiz | Le 4 serie, spostando la data; senza risposta | **Superato**: 12 domande diverse, richiesta di scegliere, punteggio finale |
| Rotazione del quiz | Calcolo su 400 giorni | **Superato**: la serie cambia ogni giorno e ricomincia dopo 4 |
| Nessun salvataggio | localStorage, sessionStorage, cookie; ricarica | **Superato**: tutti vuoti, la pagina riparte da capo |
| Risorse esterne | Richieste di rete | **Superato**: solo Google Fonts |
| Errori in console | Durante tutte le prove | Nessuno |
| Schermi stretti | 320, 768, 1440, 1920 px, 3 schermate | **Superato**: nessuno scorrimento orizzontale |
| Tastiera | Percorso completo, font e quiz, solo tasti | **Superato**: 44 tappe |
| Focus | Contorno in ogni tappa; posizione al cambio schermata | **Superato**: contorno sempre presente, elemento sempre visibile, focus sul titolo. Non misurato il contrasto del contorno |
| Contrasto dei testi | Calcolo sui testi visibili di schermate 1, 2, 3 con errore, quiz | **Superato**: minimo 4,59:1. Solo colori di sfondo pieni; non include testi dentro le immagini né bordi e icone |
| Contrasto delle anteprime | 20.404 palette, comprese quelle quasi bianche, quasi nere e grigie | **Superato**: testo almeno 4,51:1, pulsante sul fondo 3,00:1, scritta del pulsante 4,50:1 |
| Riduzione animazioni | Preferenza «riduci movimento» attivata nel browser | **Superato**: 0 animazioni in tutte le schermate, pulsante «Ferma animazioni» nascosto |
| Catalogo | 1354 parole, 5 giri di direzioni (20.310) | **Superato**: sempre 5 foto e 5 colori diversi; 0 doppioni, 0 foto senza descrizione |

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
| `github-pages/index.html` | Identico byte per byte a `moodset.html`; aperto da disco con la rete bloccata mostra la prima schermata |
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
| `?essenziale` | **Superato**: nessun pattern, 0 animazioni attive in schermata 1, 2 e 3, «Ferma» nascosto, interruttore premuto |
| «Crea moodboard» a 1440×900 | **Superato**: visibile senza scorrere (bordo inferiore a 851 px) |
| Timbro, lama, schegge e taglio | **Superato**: nessuno compare con Approva, Cambia e allo sblocco (3 → 4 di 4); lo sblocco funziona |
| Percorso in essenziale | **Superato**: «nostalgia» e «zorbo» (con avviso), Altre 3, Approva, Cambia, download, quiz completo |
| PNG | **Superato**: stesso file (stesso hash) scaricato in essenziale, in completa e di nuovo in essenziale; 1920×1080 |
| Interruttore da tastiera | **Superato**: Tab lo raggiunge subito dopo «Vai al contenuto»; Invio e Spazio lo attivano e disattivano; il focus resta sul pulsante |
| «Riduci movimento» | **Superato**: «Ferma» resta nascosto come prima, l'interruttore funziona |
| 320, 768, 1920 px, completa ed essenziale | **Superato**: nessuno scorrimento orizzontale; i pulsanti non coprono il titolo. A 320 px i due pulsanti vanno su due righe e il primo copre un po' il pattern (versione completa) |
| Nessun salvataggio | **Superato**: localStorage, sessionStorage e cookie vuoti |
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

## Controlli ancora aperti
- [ ] Lettore di schermo (VoiceOver o NVDA).
- [ ] Safari, Firefox, Edge.
- [ ] Telefono vero, con il tocco.
- [ ] Doppio clic sul file con il Wi-Fi spento, sul computer della demo.
- [ ] Spaziatura del testo aumentata e modalità a contrasto elevato.
- [ ] Conformità WCAG 2.2 AA completa: qui sono stati controllati solo i punti in tabella.
- [ ] Link in finestra anonima, da un altro computer e da telefono, compreso il download ([passaggi](pubblicazione.md)).
- [ ] Condivisione del file Figma.
- [ ] Rilettura delle 9 domande nuove del quiz.
- [ ] Test di 5 minuti con un altro gruppo: [test-utenti.md](test-utenti.md).
- [ ] Demo cronometrata: [demo.md](demo.md).
