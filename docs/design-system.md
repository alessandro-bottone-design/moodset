# MOODSET: design system

Descrive la v3. Per i valori fa fede il codice: `src/styles/index.css`, `src/lib/token.ts`, `src/data/composizioni.json`.

Fonte di partenza: il file Figma `moodset` (https://www.figma.com/design/AEKp47a4dDin8mtlHSiexH) e le prove di interfaccia in `archivio/prove-v3/` (prova B per le schermate, tavole D per le composizioni). Le misure di v1 e v2 sono nella cronologia git di questo file.

Stile: Costruttivismo russo spinto nell'interfaccia (blocchi pieni, rosso in grande, Oswald maiuscolo, moduli geometrici). La tavola e il PNG restano neutri: fondo chiaro, nessuna forma decorativa, l'impatto viene dai tagli delle foto. Riferimenti: [riferimenti dello stile](riferimenti-stile.md).

## 1. Token

### Colori

| Token | HEX | Uso |
|---|---|---|
| `carta` | #E8DFCB | Sfondo dell'interfaccia, testo su rosso e nero |
| `tavola` | #F7F5F0 | Fondo della tavola e del PNG |
| `carta-2` | #DDD2BA | Fondi secondari, comandi spenti |
| `grigio-1` | #B5A98F | Bordi non attivi |
| `grigio-2` | #5F574C | Testo secondario e comandi non disponibili |
| `grigio-3` | #3F3830 | Riserva |
| `nero` | #1A1714 | Testo, bordi, fondi pieni, focus |
| `accento` | #BE2419 | Pulsante principale, scelta e selezione; campiture decorative nei blocchi |

Contrasti: nero su carta 13,47:1, carta su accento 4,59:1. Nero e rosso uno sull'altro (2,94:1) mai per testo o stati. Le palette delle moodboard sono contenuto, non interfaccia.

### Spaziature, forma, icone

- `--spacing` 8 px, passi 0, 1, 2, 3, 4, 6, 8, 12 (0-96 px).
- Raggio 0, nessuna ombra, gradiente, sfocatura o trasparenza. Separazioni con bordi pieni da 2, 4 e 8 px.
- Icone `lucide-react`, `strokeWidth={1.5}`, 24 px, `aria-hidden`.

### Tipografia

- **Oswald 700 maiuscolo:** titoli `h1`-`h3`, pulsanti, schede.
- **Archivo 400 e 700:** testo, campi, etichette. Corpo 20 px, mai sotto 16 px nell'interfaccia.
- **Titolo della tavola:** Archivo, Oswald, Playfair Display o Space Mono, tutti liberi. Con l'AI parte dal font della direzione. Sulla tavola solo Oswald va in maiuscolo.

## 2. Componenti

### Blocchi e Forma

La pagina è fatta di blocchi a tutto campo separati da bordi neri. `components/Forma.tsx` riempie un blocco con un modulo piatto, da bordo a bordo, solo decorativo (`aria-hidden`): `quarto`, `quarto2`, `semi`, `semiLato`, `cerchi`, `raggi`, `freccia`, `gradoni`, `taglio`, `righe`, `barre`, `punti`, `pieno`. Fondo e segno si scelgono tra nero, rosso, carta e carta-2. Raggiere e frecce possono muoversi.

### Manifesto (home)

La parola scritta diventa una composizione: ogni lettera è un blocco in Oswald stirato al suo riquadro, con moduli di `Forma` intorno (`lib/manifesto.ts`, `components/Manifesto.tsx`). Stessa parola, stesso manifesto. A campo vuoto scrive «moodset». Durante l'attesa si ricompone da solo. È decorazione: campo, etichetta ed errori sono HTML normale.

### Taglio e movimento

| Cosa | Come |
|---|---|
| Passaggio tra schermate | Due fasce diagonali, rossa sopra e nera sotto, 0,45 s in tutto; non bloccano clic e focus |
| Manifesto | I blocchi si aprono al primo montaggio e scorrono quando la parola cambia |
| Tavola | Si monta solo alla creazione, con un ingresso diverso per composizione; poi solo dissolvenze |

Tutto fermo con «riduci movimento», con l'icona «Ferma animazioni» (home) e con `?essenziale`.

### Pulsanti (`components/ui/button.tsx`)

Oswald 700 maiuscolo, bordo di 2 px, alti almeno 48 px.

| Variante | Aspetto | Uso |
|---|---|---|
| `default` | Rosso, testo carta; al passaggio nero | Azione principale |
| `secondary` | Carta, bordo nero; al passaggio e se premuto nero | Le altre |
| `link` | Archivo sottolineato | Azioni minori |

Non disponibile: `aria-disabled` con bordo tratteggiato, così resta raggiungibile. Focus: contorno nero di 3 px a distanza.

### Carta direzione

Nome nel font della direzione e stato «Scegli» o «Scelta» con spunta, mosaico di 5 immagini (la prima grande il doppio), una frase, i 5 colori con i codici. La carta scelta ha il fondo rosso. Tutta la carta è un radio.

### Editor

Barra in alto (annulla, ripeti, Rimescola, cambia direzione, nuova parola, Scarica PNG), tavola al centro, pannello a destra con le schede **Pezzo**, **Composizione** (con font e Sfida del giorno) ed **Esporta**, e «Affina» fisso in fondo. «Perché questa moodboard» compare nella scheda Pezzo per le direzioni con l'AI.

Sulla tavola la selezione e il focus sono contorni che seguono la forma del pezzo; il blocco ha un lucchetto.

### Disposizione

Da 1280×720 ogni schermata sta nell'altezza dello schermo. Sotto 1024 px di larghezza, o in altezze minori, i blocchi si impilano e la pagina scorre in verticale; «Scarica PNG» resta in basso quando c'è altezza.

## 3. Composizioni

Quattro impaginazioni 1920×1080, con 5 foto, 5 campioni con codice e nome, titolo «parola, direzione», crediti Unsplash e firma «Moodset». La geometria sta in un solo file, `src/data/composizioni.json`, usato da schermo e PNG.

| Composizione | Si apre | Foto |
|---|---|---|
| Griglia | Subito | Riquadri a griglia, una dominante |
| Diagonale | Al 1° PNG | Tagli obliqui |
| Cuneo | Al 2° PNG diverso | Un cerchio centrale e pezzi che chiudono il rettangolo |
| Fascia | Al 3° PNG diverso | Due fasce con il titolo gigante in mezzo |

Il corpo del titolo si calcola da solo (`lib/titolo.ts`) da 1 a 40 caratteri.

## 4. Testi

Frasi brevi, concrete, senza emoji. Quelli comuni sono in `src/data/testi.ts`.

| Dove | Testi principali |
|---|---|
| Home | «Moodset» · «Scrivi una parola o un'emozione. Ti propongo 3 direzioni.» · «Parola o emozione» · «Cerca» · Esempi: calma, energia, nostalgia, lusso · «Riprendi…» · «Moodboard salvate» |
| Attesa | «Cerco tre direzioni…» · «Ci vuole ancora un momento…» · «Usa il catalogo» |
| Direzione | «Scegli la direzione» · «Scegli» / «Scelta» · «Indietro», «Altre 3», «Crea moodboard» · «Prima scegli una direzione.» |
| Editor | «Rimescola», «Cambia», «Blocca» / «Sblocca», «Affina con una frase», «Scarica PNG», «Salva e condividi» |
| Sblocchi | «Aperte N di 4. Ogni PNG diverso ne apre un'altra.» · «Si apre al prossimo PNG» |
| Parola fuori catalogo | «… non è nel catalogo di foto: questi disegni nascono dalle lettere, non dal significato.» |

## 5. Regole di comportamento

- Si parte con una composizione aperta su quattro. Conta ogni PNG diverso; lo stesso file due volte no. La Sfida del giorno non conta.
- Bloccare non è obbligatorio per scaricare. I pezzi bloccati resistono a «Cambia», «Rimescola» e «Affina».
- Ogni modifica alla tavola si può annullare.
- Il lavoro si salva da solo nel browser ([privacy](../architettura.md#privacy)).
- Nessuna funzione a tempo, serie o penalità.
- Il nome accessibile dei colori segue il testo visibile: prima HEX, poi nome.
- Al cambio di schermata il focus va sul titolo; errori e conferme si annunciano.

## 6. Immagini e parole

| Caso | Immagini | Direzioni |
|---|---|---|
| AI disponibile, qualsiasi parola | Unsplash, con credito | 3 generate da Gemini |
| Riserva, 40 parole principali | Catalogo | 3 scritte a mano |
| Riserva, altra parola riconosciuta | Catalogo | Chiara, Scura, Vivace |
| Riserva, parola sconosciuta | Disegni del codice, con avviso | 3 gruppi di disegni |

- **40 principali:** calma, mare, montagna, foresta, notte, estate, inverno, autunno, primavera, città, natura, caffè, silenzio, deserto, pioggia, sole, fiori, cucina, energia, nostalgia, lusso, amore, felicità, viaggio, musica, infanzia, eleganza, libertà, mistero, tecnologia, festa, vintage, sport, arte, futuro, tradizione, benessere, sogno, forza, semplicità.

- **Catalogo:** foto CC0 o di pubblico dominio da Wikimedia Commons, 760×570 WebP ([crediti](crediti-foto.md)). Nei riquadri grandi del PNG si può vedere compressione.
- **Testo alternativo:** in italiano per il catalogo; le descrizioni di Unsplash sono in inglese e marcate come tali.

## 7. Sfida del giorno: le domande

4 serie da 3 domande. La serie dipende dalla data del dispositivo: cambia ogni giorno e ricomincia dopo 4.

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

Dopo ogni risposta: «Giusto.» oppure «Non proprio.», seguito dalla spiegazione.
