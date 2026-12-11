# MOODSET: design system

Da dare a Claude per costruire l'app. Fonte: file Figma `moodset` (https://www.figma.com/design/AEKp47a4dDin8mtlHSiexH), dopo le correzioni di accessibilità del 7 dicembre 2026.

Dove scrivo **(codice)**, il valore non è in Figma: è una scelta fatta per lo sviluppo.

> **v2, 11 dicembre 2026.** Con la migrazione a React il sistema è stato semplificato. **Per il codice attuale valgono la sezione «0. Token della v2» e, per i valori, `src/styles/index.css`.** Le sezioni da 3 a 8, 13 e 14 sotto descrivono la v1 (Costruttivismo con rosso, Oswald, pattern e animazioni) e restano come storia del progetto: dove sono superate lo dice una nota. Le sezioni 10-12 (testi, comportamento, parole) valgono ancora, salvo i dettagli segnalati.

## 0. Token della v2

Una sola palette neutra e un solo accento. Niente gradienti, ombre, glow. Le regole sono controllate da `npm run check:slop` ([sviluppo](../sviluppo.md)).

### Colori (`@theme` in `src/styles/index.css`)

| Token | HEX | Uso |
|---|---|---|
| `carta` | **#E8DFCB** | Sfondo, testo sul pulsante rosso |
| `carta-2` | #DDD2BA | Fondi secondari, campi spenti |
| `grigio-1` | #B5A98F | Bordi non attivi, linee dei passi |
| `grigio-2` | #5F574C | Testo secondario («sei qui») |
| `grigio-3` | #3F3830 | Riserva per testi e bordi scuri |
| `nero` | **#1A1714** | Testo, bordi, contorno del focus |
| `accento` | **#BE2419** | Solo l'azione principale e lo stato selezionato |

Il tema shadcn è riscritto sui token: `--primary` è l'accento, `--background` la carta, `--foreground` il nero, `--border`, `--input` e `--ring` sono nero, `--destructive` è nero (gli errori si segnalano con icona e grassetto, non con un altro colore), `--radius` è 0. I colori delle palette proposte all'utente sono contenuto, non interfaccia. Contrasti: nero su carta 13,47:1; accento su carta e carta su accento 4,59:1 (valori della v1, stessi colori). Nero su accento resta vietato per il testo (2,94:1).

### Spaziature

`--spacing` è 8 px e si usano solo i passi della scala fissa:

| Passo Tailwind | 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12 |
|---|---|---|---|---|---|---|---|---|
| Pixel | 0 | 8 | 16 | 24 | 32 | 48 | 64 | 96 |

Niente valori frazionari né arbitrari. Eccezione: bordi e contorni da 1 e 2 px (`border-2`, `outline-2`). La scala sostituisce la base 10 della v1 (sezione 6).

### Tipografia

Un solo font d'interfaccia: **Archivo**, nei pesi 400 e 700 (pacchetto `@fontsource/archivo`, serviti dal sito). Nessun maiuscolo, nessun `text-transform`. Titoli in 700, testo in 400. Corpo del testo 20 px (`text-xl`); testo piccolo 16 px (`text-base`, anche per i codici colore); titoli di schermata 48 px (`text-5xl`), titolo della prima schermata 60 px (`text-6xl`), titoli di riquadro 24 px (`text-2xl`). Il testo con informazioni non scende sotto 16 px.

Il titolo della tavola (e del PNG) è contenuto di chi usa il tool, non interfaccia. Di default è Archivo 700; alla 4ª moodboard si sbloccano **Oswald**, **Playfair Display** e **Space Mono**, un peso ciascuno (700), caricati solo quando servono.

### Icone

Solo `lucide-react`, `strokeWidth={1.5}`, dimensione `size-3` (24 px), decorative con `aria-hidden`. Sostituiscono le emoji e i simboli testuali della bozza (`✓`, `!`, frecce). Usate: ArrowRight, ArrowLeft, Check, Download, Info, CircleAlert, Pause, Play, RefreshCw, Replace, RotateCcw, Undo2, Rows3.

### Forma e componenti

- Raggio 0, bordi pieni da 2 px, nessuna ombra.
- **Pulsante** (shadcn): riempito di accento per l'azione principale, `secondary` (carta con bordo nero) per le altre, `link` per «Cambia direzione» e «Nuova parola». Una sola azione piena per schermata.
- **Direzione scelta**: bordo e contorno in accento, più il segno «Scelta» con icona Check (il colore non è l'unico segnale).
- **Pezzo della tavola selezionato**: bordo in accento; approvato: spunta Check in un riquadro. La tavola è 16:9 con le stesse coordinate del PNG.
- **Barra dei passi** (`Passi`): tre voci con linea superiore, quella attuale in nero, grassetto e «sei qui».
- **Sblocchi**: quattro quadrati da 24 px, pieni di accento quando fatti.
- **Quiz**: `Dialog` shadcn.
- **Focus**: contorno di 2 px, distanziato di 2 px (4 sul titolo e sui pezzi della tavola).
- **Movimento**: solo dissolvenza e piccolo spostamento di 16 px in entrata (Motion, 0,3 s); spento con «riduci movimento», con «Ferma animazioni» e nella versione essenziale. La barra del download è una barra nera che scorre (ferma e piena senza movimento).

### Cosa è stato tolto rispetto alla v1

Pattern geometrici SVG (cinque moduli, righe, calcolo del lato), taglio diagonale tra schermate, timbro «APPROVATO», lama rossa del «Cambia», schegge dello sblocco, titoli in maiuscolo e in Oswald, rosso come colore dei titoli, scala a base 10. Restano la griglia rigida, il raggio 0, l'accento rosso, il PNG identico tra versione completa ed essenziale.

## 1. Prodotto

- **Nome:** MOODSET
- **Cosa fa:** da una parola o un'emozione propone 3 direzioni visive; si rifinisce la moodboard e si scarica un PNG 1920×1080 con massimo 5 colori e 5 immagini.
- **Per chi:** graphic e brand designer junior all'inizio di un progetto.
- **Stile:** v1: Costruttivismo Russo (forme geometriche piene, rosso, nero e tono carta, angoli vivi). **v2: direzione neutra**, con la griglia rigida e il raggio 0 del Costruttivismo. Opere e fonti: [riferimenti dello stile](riferimenti-stile.md).

## 2. Vincoli

Vincoli della traccia per la v1: un solo file HTML con CSS e JavaScript inline; nessuna libreria o risorsa esterna, tranne font web con fallback di sistema. **Nella v2 questi due sono superati per scelta del gruppo** (React, Vite, pacchetti npm, foto come file). Restano: nessun backend; nessun localStorage o sessionStorage; dati finti; massimo 3 schermate; testi in italiano; WCAG 2.2 livello AA.

## 3. Colori

> v1: sostituita dalla sezione 0 (palette neutra e un solo accento; i token `--rosso` e `--carta` diventano `accento` e `carta`).


### Primitivi
| Variabile Figma | CSS (codice) | HEX | Uso |
|---|---|---|---|
| `primitive-colors/bianco` (carta) | `--carta` | **#E8DFCB** | Sfondo, testo sui pulsanti |
| `primitive-colors/nero` | `--nero` | **#1A1714** | Testo, bordi, forme |
| `primitive-colors/rosso` | `--rosso` | **#BE2419** | Azione principale, errore, passo attuale |

### Token semantici
| Gruppo | Token | Valore |
|---|---|---|
| Pulsante | riposo: sfondo / testo | rosso / carta |
| | hover: sfondo / testo / bordo 4 px | rosso / carta / nero |
| | premuto: sfondo / testo | carta / rosso |
| | focus: contorno 3 px (`--button-focus-ring`) | nero |
| | disattivato: sfondo / testo | rosso 40% / carta 40% |
| Campo | riposo: sfondo / bordo / segnaposto | carta / nero / nero 70% |
| | focus e compilato: sfondo / bordo / testo | carta / rosso / nero |
| | errore: sfondo / bordo / testo | carta / rosso / rosso |
| Titoli | principale / secondario | rosso / nero (su fondo pieno: carta) |
| Pattern | primario / secondario / terziario | carta / nero / rosso |

### Coppie di colori ammesse
| Testo su sfondo | Contrasto | Uso |
|---|---|---|
| nero su carta | 13,47:1 | Ovunque |
| rosso su carta, carta su rosso | 4,59:1 | Ovunque |
| nero 70% su carta | 5,76:1 | Segnaposto |
| nero su rosso, rosso su nero | 2,94:1 | **Mai per testo o per distinguere stati** |

I colori delle palette proposte all'utente sono contenuto, non colori dell'interfaccia: il codice HEX va scritto su fondo carta.

## 4. Font

> v1: nella v2 c'è un solo font d'interfaccia, Archivo 400 e 700, senza maiuscolo. Oswald resta solo come font sbloccabile del titolo della tavola.


| Ruolo | Famiglia | Pesi | Fallback di sistema (codice) |
|---|---|---|---|
| Titoli, pulsanti, passo attuale | **Oswald** | 700 (400 solo per didascalie) | `"Arial Narrow", Impact, sans-serif` |
| Testo, etichette, campi | **Archivo** | 400, 700 | `Arial, Helvetica, sans-serif` |

Origine: Google Fonts. Spaziatura tra lettere: 0. Titoli e pulsanti in maiuscolo. Nessun testo informativo ruotato.

## 5. Dimensioni del testo

> v1: le misure della v2 sono nella sezione 0.


| Stile | Desktop | Sotto 900 px (codice) | Interlinea (codice) | Uso |
|---|---|---|---|---|
| display-xl | 80 px | 44–64 px fluido | 1,05 | Titolo di schermata |
| heading-l | 40 px | 32 px | 1,15 | Sezioni |
| heading-m | 30 px | 24 px | 1,2 | Titolo del badge, etichette forti |
| body-default | 20 px | 18 px | 1,5 | Testo, campo, pulsante grande |
| body-small | 16 px | 16 px | 1,5 | Note, codici colore, pulsante medio |
| caption-xs | 12 px | non usare | 1,4 | Solo decorazione |

In Figma l'interlinea è AUTO. Nel codice il testo più piccolo con informazioni è 16 px.

## 6. Spaziature, bordi, forme

> v1: nella v2 la scala è 8, 16, 24, 32, 48, 64, 96 px (sezione 0). Bordi da 2 px e raggio 0.


**Scala a base 10 (codice)**, dai valori più usati in Figma:

| Token | Valore | Uso |
|---|---|---|
| `--s1` | 10 px | Padding interno dei pulsanti e del campo, etichetta e campo |
| `--s2` | 20 px | Spazio tra gruppi, tra cornici, padding del badge |
| `--s3` | 30 px | Spazio tra blocchi |
| `--s4` | 40 px | Tra contenuto e barra di avanzamento |
| `--s6` | 60 px | Margine tra colonne e bordo pagina |

- **Bordi:** 2 px (campo), 4 px (hover, cornici leggere), 8 px (moodboard, badge, avanzamento). **(codice, semplifica 2–15 px)**
- **Raggio:** 0. Solo i punti sono cerchi.
- **Ombre:** nessuna.

## 7. Componenti

> v1: i componenti sono ora quelli shadcn riscritti sui token (sezione 0). Le misure in pixel qui sotto non valgono più.


| Componente | Misure | Note |
|---|---|---|
| Pulsante grande | alto 50, padding 10×20, Oswald 700 20 px | Azione principale |
| Pulsante medio | alto 44, padding 10×20, Oswald 700 16 px | Esempi, quiz |
| Pulsante secondario **(codice)** | come sopra, fondo carta, bordo 2 px nero | Una sola azione piena per schermata |
| Campo + pulsante | alto 54, campo 372, pulsante attaccato a destra | Etichetta sopra, errore sotto |
| Cornice direzione | 374×285, fondo nero, interno 308×212 | Scelta: bordo rosso 15 px e "✓ Scelta" |
| Anteprima palette **(codice)** | 5 righe sotto ogni direzione: campione 34×22, codice HEX e nome, 16 px | Stesso ordine anche per le tecnologie assistive |
| Anteprima di interfaccia **(codice)** | in ogni direzione, sopra i campioni: titolo 20 px, testo 16 px, finto pulsante; bordo 2 px nero | Colori presi dalla palette, vedi sotto. Non entra nel PNG |
| Pulsante animazioni **(codice)** | secondario medio, in alto a destra | "Ferma animazioni" / "Riavvia animazioni" |
| Interruttore versione **(codice)** | secondario medio, a sinistra di «Ferma animazioni»; attivo: nero con testo carta | "Versione essenziale" (sempre uguale, `aria-pressed`) |
| Barra di avanzamento | punti 40 px, linea 10 px | 1 Parola, 2 Direzione, 3 Moodboard, "· sei qui" |
| Moodboard | 16:9 (800×450 a schermo), bordo 8 px | PNG 1920×1080 |
| Badge | largo 246, padding 20, bordo 8–13 px | 4 punti, "N di 4 moodboard", Sfida del giorno |

### Colori dell'anteprima di interfaccia (codice)

| Parte | Regola | Contrasto minimo |
|---|---|---|
| Fondo | Il colore più chiaro della palette; il più scuro se la maggioranza è molto scura | |
| Testo | Il colore della palette più leggibile; se nessuno basta, `--nero` o `--carta`; ultima riserva nero o bianco puri | 4,5:1 sul fondo |
| Pulsante | Il colore più vivace che si stacca dal fondo; altrimenti il colore del testo | 3:1 sul fondo |
| Scritta del pulsante | Stessa regola del testo | 4,5:1 sul pulsante |

Con finestre alte fino a 1000 px (e larghe oltre 900) le cornici della schermata 2 diventano più basse, per lasciare visibile «Crea moodboard».

**Stati del focus:** contorno nero di 3 px distanziato di 3 px su tutti gli elementi interattivi. **Bersagli:** almeno 44×44 px.

## 8. Pattern geometrici

> **Tolti nella v2.** Descrizione conservata come storia del progetto.


Cinque moduli 180×180: `griglia-punti` (9 punti, angoli rossi), `raggiera` (raggi alternati rossi e neri su carta), `freccia` (rossa su nero), `cerchi` (cerchio nero su rosso con anello carta decentrato), `triangoli` (due metà rossa e nera separate da una diagonale carta).

**Regola (codice): solo moduli interi.** Un modulo non si taglia mai. Ogni riga alterna due moduli e le righe si ripetono nello stesso ordine:

| Schermata | Righe (due moduli che si alternano) |
|---|---|
| 1 | frecce (destra e sinistra) · punti e cerchi · triangoli e raggiere · raggiere e triangoli · cerchi e punti · poi da capo |
| 2 | punti · raggiere e triangolo · frecce e cerchio · cerchi e freccia · triangoli e raggiera · punti · poi da capo |
| 3 | nessun pattern |

- **Lato del modulo:** dipende solo dall'altezza dello schermo, così una schermata contiene righe intere: 180 px se l'altezza è un multiplo di 180 (900, 1080), altrimenti poco di più o di meno (192 px a 768).
- **Larghezza della colonna:** un numero intero di moduli, il più vicino al 47% (schermata 1) o al 28% (schermata 2); il testo resta largo almeno 400 px.
- **Altezza:** la schermata 1 occupa lo schermo; se la 2 ha più contenuto dello schermo, la sezione cresce fino alla riga intera successiva (fino a 179 px di margine in fondo).
- **Sotto 900 px:** una sola riga, 5 moduli nella 1 e almeno 3 nella 2.
- Esempi: 1920×1080: 5×6 e 3×7 · 1440×900: 4×5 e 2×6 · 1280×720: 3×4 e 2×6 · 1024×768: 3×4 e 1×9 (colonna e righe × moduli).
- Si ridisegna solo se cambia il numero di righe o colonne.

Sono decorativi: nascosti agli screen reader.

## 9. Impaginazione

> v2: niente pattern; ogni schermata ha una colonna centrata (larghezza massima 64 rem la prima, 80 rem le altre due). La tavola 16:9 è sotto i 40 rem una griglia a due colonne. Il resto della sezione descrive la v1.

- Base 1920×1080.
- Schermata 1: pattern a sinistra (circa 47%, a gradini di un modulo), contenuto a destra centrato in verticale.
- Schermata 2: pattern a sinistra (circa 28%, a gradini di un modulo), titolo, 3 cornici affiancate, pulsanti, barra.
- Schermata 3: senza pattern; moodboard e badge affiancati, pulsanti, riga di stato, barra. Larghezza massima 1180 px.
- **(codice)** Sotto 900 px: una colonna, il pattern diventa una fascia in alto, le cornici si impilano. Nessuno scorrimento orizzontale a 320 px.

## 10. Testi

Nuovi testi da controllare.

### Schermata 1: Parola
- Titolo: **Moodset** (v1: MOODSET in maiuscolo)
- Primo utilizzo: "Prima volta qui? Scrivi una parola o scegli un esempio. Ti propongo 3 direzioni."
- Dopo: "Scrivi una parola o un'emozione. Ti propongo 3 direzioni."
- Etichetta: "Parola o emozione" · segnaposto "Es.: nostalgia" · pulsante **Cerca**
- Esempi: "Oppure prova:" calma, energia, nostalgia, lusso
- Errore, vuoto: "Scrivi una parola o scegli un esempio."
- Attesa, se il catalogo non è ancora pronto: "Carico il catalogo di foto…"
- Parola fuori catalogo (schermate 2 e 3): "«zorbo» non è nel catalogo di foto: qui vedi illustrazioni disegnate dal codice. Colori e forme dipendono dalle lettere, non dal significato."

### Schermata 2: Direzione
- Titolo: "Scegli la direzione"
- Testo: "Tre modi di leggere «nostalgia». Potrai cambiare ogni dettaglio."
- Se è stata riconosciuta solo una parte della frase, si aggiunge: "Ho riconosciuto: mare."
- Pulsanti: **Crea moodboard**, Altre 3, Indietro
- Nomi: scritti a mano per le 40 parole principali; "Chiara", "Scura", "Vivace" per le altre parole riconosciute; "Composizione 1, 2, 3" per quelle fuori catalogo
- Scelta: "✓ Scelta" · "Hai scelto Pellicola."
- Errore: "Prima scegli una direzione."

### Schermata 3: Moodboard
- Titolo: "La tua moodboard"
- Testo: "«nostalgia» · Pellicola. Seleziona un colore o un'immagine."
- Pulsanti: **Scarica PNG**, Approva (o Togli approvazione), Cambia
- Stato: "Selezionato: colore 1 · 0 di 10 approvati"
- Elemento approvato: "È approvato: togli l'approvazione per cambiarlo."
- Secondari: "Cambia direzione", "Nuova parola"
- Successo: "Scaricata: moodboard-nostalgia.png (1920×1080)."
- Errore: "Non riesco a creare l'immagine. Il lavoro è ancora qui: riprova." · **Riprova**

### Badge e sblocco
- "Prossimo sblocco" · "N di 4 moodboard" · "Nuovi font alla 4ª moodboard."
- Sblocco: "Sbloccati nuovi font!" · "Font del titolo": Oswald, Playfair Display, Space Mono

### Sfida del giorno (facoltativa, nella schermata 3)
- Invito: "Sfida del giorno" · "3 domande, senza tempo né penalità." · **Inizia la sfida**
- Pulsanti: Conferma, Avanti, Chiudi
- Fine: "Hai risposto bene a N domande su 3. Domani trovi tre domande diverse."

4 serie da 3 domande. La serie dipende dalla data del dispositivo: cambia ogni giorno e ricomincia dopo 4. Nulla viene salvato.

**Serie 1** (le 3 originali)

| Domanda | Risposte (✓ giusta) | Spiegazione |
|---|---|---|
| Hai cinque colori molto accesi. Come crei una gerarchia? | Li uso in parti uguali · ✓ Uno dominante, gli altri accenti · Ne aggiungo un sesto | Un colore dominante guida l'occhio; gli accenti funzionano perché sono pochi. |
| La palette è calda e morbida, ma un'immagine è fredda e lucida. Cosa fai? | La tengo per varietà · Aggiungo altre immagini fredde · ✓ La cambio o la porto sugli stessi toni | Un elemento fuori tono diventa protagonista senza volerlo. |
| Devi scrivere un testo piccolo sopra un colore. Cosa controlli per primo? | ✓ Il contrasto tra testo e sfondo · Che il colore sia di moda · Che il testo sia maiuscolo | Per il testo normale serve almeno 4,5:1, altrimenti molte persone non lo leggono. |

**Serie 2** (nuove, da rileggere)

| Domanda | Risposte (✓ giusta) | Spiegazione |
|---|---|---|
| Un'informazione deve arrivare anche a chi non distingue bene i colori. Cosa aggiungi al colore? | Una seconda tinta simile · ✓ Un'etichetta, un'icona o una forma · Più saturazione | Il colore da solo non basta: serve un secondo segnale. |
| Le tue cinque immagini hanno soggetti diversi. Cosa le può tenere insieme? | ✓ Una luce e una gamma di colori simili · Cornici tutte diverse · Un font diverso per ognuna | Soggetti diversi stanno insieme quando condividono luce, colori o inquadratura. |
| Vuoi che chi guarda la moodboard parta da un'immagine precisa. Cosa fai? | Le faccio tutte uguali · Metto una scritta su ognuna · ✓ La faccio più grande delle altre | La dimensione è un segnale immediato: l'occhio va prima su ciò che è più grande. |

**Serie 3** (nuove, da rileggere)

| Domanda | Risposte (✓ giusta) | Spiegazione |
|---|---|---|
| Un pulsante deve spiccare in una pagina tutta dai toni freddi. Quale colore provi? | ✓ Un accento caldo, con contrasto sufficiente · Un azzurro molto vicino al fondo · Un grigio chiaro | La differenza di temperatura lo stacca; il contrasto va comunque misurato. |
| Un'immagine ti piace molto, ma non c'entra con la parola di partenza. Cosa fai? | La metto in grande · ✓ La tolgo dalla moodboard · Aggiungo altre immagini fuori tema | Una moodboard racconta una direzione: ciò che non la sostiene la confonde. |
| Titolo e testo hanno la stessa dimensione e lo stesso peso. Come li distingui? | Li allineo a destra · Uso lo stesso colore per entrambi · ✓ Cambio dimensione o peso del titolo | Un salto chiaro di dimensione o peso dice cosa leggere per primo. |

**Serie 4** (nuove, da rileggere)

| Domanda | Risposte (✓ giusta) | Spiegazione |
|---|---|---|
| Presenti una palette a un cliente. Cosa aiuta a usarla bene? | Solo i cinque campioni · ✓ Il ruolo di ogni colore: fondo, testo, accento · Un nome di fantasia per ogni colore | Indicare il ruolo evita che un accento diventi il fondo o che il testo non si legga. |
| La moodboard deve parlare di calma. Quale scelta è coerente? | ✓ Contrasti morbidi e composizioni con spazio · Diagonali fitte e colori accesi · Molte scritte sovrapposte | Spazio e contrasti morbidi sostengono l'idea; l'agitazione visiva la contraddice. |
| Tutto nella pagina è in grassetto e a colori. Cosa succede? | Si legge tutto prima · La gerarchia diventa più chiara · ✓ Niente risalta davvero | L'enfasi funziona per differenza: se tutto è forte, l'occhio non sa dove andare. |

Dopo ogni risposta: "Giusto." oppure "Non proprio.", seguito dalla spiegazione.

## 11. Regole di comportamento

- La demo parte da 3 moodboard su 4. Il primo download di una nuova moodboard fa avanzare il contatore; riscaricarla no.
- Al primo download della quarta si sbloccano i font.
- L'approvazione non è obbligatoria per scaricare.
- Tutto resta in memoria: ricaricando la pagina si riparte.
- Funzioni principali mai bloccate; niente conto alla rovescia, serie o penalità.
- Il nome accessibile dei campioni segue il testo visibile: prima HEX, poi nome del colore.
- Il PNG viene creato da una copia della moodboard fatta al clic; finché non è pronto non ne parte un altro.
- Al cambio di schermata il focus va sul titolo; errori e conferme sono annunciati (`aria-live`).
- "Altre 3" propone fino a 5 gruppi di direzioni, poi torna al primo.
- "Cambia" su una foto ne propone un'altra degli stessi temi, senza doppioni; i colori non approvati seguono le nuove foto.

## 12. Immagini e parole

| Parola scritta | Immagini | Direzioni |
|---|---|---|
| Una delle 40 principali | foto del catalogo | 3 scritte a mano |
| Un'altra parola riconosciuta | foto del catalogo | Chiara, Scura, Vivace |
| Qualsiasi altra | illustrazioni disegnate dal codice, con avviso | 3 composizioni |

- **40 principali:** calma, mare, montagna, foresta, notte, estate, inverno, autunno, primavera, città, natura, caffè, silenzio, deserto, pioggia, sole, fiori, cucina, energia, nostalgia, lusso, amore, felicità, viaggio, musica, infanzia, eleganza, libertà, mistero, tecnologia, festa, vintage, sport, arte, futuro, tradizione, benessere, sogno, forza, semplicità.
- **Foto:** di pubblico dominio o CC0 da Wikimedia Commons, ritagliate 4:3 a 760×570 WebP e salvate come file `public/foto/<id>.webp` (v1: incorporate in fondo a `moodset.html`, ora in `archivio/v1-file-singolo/`). Provenienza in [crediti-foto.md](crediti-foto.md).
- **Riconoscimento:** ignora maiuscole e accenti, prova singolare e plurale, legge le parole di una frase.
- **Colori:** ricavati dalle foto scelte, con nomi italiani.
- **Testo alternativo:** ogni foto ha una descrizione in italiano.
- **Limite:** nelle foto ingrandite nel PNG (fino a 760×600) può vedersi un po' di compressione.

## 13. Animazioni (codice)

> **v1, in gran parte tolte nella v2** (vedi sezione 0, «Movimento»). Restano solo l'entrata in dissolvenza e la barra del download.


| Dove | Cosa | Durata |
|---|---|---|
| Pattern, schermate 1 e 2 | I moduli si compongono all'ingresso; poi raggiere che girano, frecce, anelli e punti che si muovono lentamente | circa 1 s, poi continuo |
| Cambio schermata | Taglio diagonale rosso e nero | 0,45 s |
| Titoli, direzioni, pezzi della moodboard | Entrano in sequenza | meno di 1 s |
| Approva | Timbro "APPROVATO" | 0,9 s |
| Cambia | Lama rossa che scopre il nuovo elemento | 0,38 s |
| Download | Barra a strisce mentre si crea il PNG | quanto serve |
| Sblocco | Forme geometriche che partono dai 4 punti | 1,4 s |

- Il movimento continuo si ferma con "Ferma animazioni" (WCAG 2.2.2).
- Con "riduci movimento" attivo nel sistema non si muove nulla e il pulsante non compare.
- Gli effetti sono decorativi, nascosti agli screen reader, senza lampeggi; non cambiano il PNG.

## 14. Versione essenziale (codice)

> v2: la versione essenziale esiste ancora (`?essenziale` o il pulsante) ma toglie solo le animazioni, perché i pattern non ci sono più. Il PNG resta identico.


Stessa pagina, senza decorazioni. Si attiva col pulsante «Versione essenziale» (in alto a destra, vicino a «Ferma animazioni») o aprendo l'indirizzo con `?essenziale`. Nessun salvataggio: ricaricando senza `?essenziale` si torna alla versione completa.

| Cosa | Versione completa | Versione essenziale |
|---|---|---|
| Pattern costruttivisti (schermate 1 e 2) | Sì | **Tolti**; contenuto su una colonna, larghezza massima 1100 px, centrato |
| Animazioni, taglio tra schermate, timbro, lama, schegge | Sì | **Tolti** (nessuna animazione attiva) |
| «Ferma animazioni» | Sì | Nascosto: non c'è più movimento da fermare |
| Barra del download | A strisce che scorrono | Rossa, ferma; il testo di stato resta |
| Colori, font, anteprime di interfaccia, sblocchi, quiz, download | Sì | **Invariati** |
| PNG scaricato | | **Identico** alla versione completa (stessi pixel nella prova) |

Il pulsante è un interruttore (`aria-pressed`): ha sempre la stessa etichetta e, se attivo, è nero con testo carta. Resta visibile anche con «riduci movimento» attivo nel sistema.
