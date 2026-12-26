# Prove dell'interfaccia di Moodset v3

Prove visive, non l'app. HTML e CSS puri con poco JavaScript, apribili con doppio clic (`file://`): niente `fetch`, niente CDN, niente build. I dati in `base/dati.json` vanno copiati nella pagina. Collegate `../base/base.css` (token e font). Le foto sono in `public/foto/`, i percorsi pronti sono nel JSON.

## Il tool
Per graphic e brand designer junior: scrivi una parola, scegli una di 3 direzioni, rifinisci la moodboard (5 foto, 5 colori), scarichi un PNG 1920x1080. Tutto in italiano. È un pezzo da portfolio.

## Idea
**Moodset è un manifesto costruttivista che si compone mentre scegli.** Coraggio: scala enorme, tensione, vuoti netti. Riferimenti da guardare per capire il linguaggio, senza copiarli né usarli come immagini: `archivio/riferimenti-stile/`. Il Figma era un punto di partenza, si può superare.

## Regole fisse
- Colori dell'interfaccia: solo i token di `base.css`. Niente gradienti, ombre, sfocature, trasparenze, angoli arrotondati (i cerchi interi sì).
- Testo rosso su nero o nero su rosso: mai (2,94:1). Testo informativo: almeno 16 px e contrasto 4,5:1.
- Oswald 700 maiuscolo per titoli e pulsanti, Archivo 400 e 700 per il resto. Spaziature multiple di 8 px.
- Icone: SVG a linea in stile Lucide, tratto 1,5. Niente emoji.
- Comandi alti almeno 48 px, focus visibile, HTML semantico, etichetta visibile sul campo.
- `prefers-reduced-motion` ferma tutto.
- Le foto e i 5 colori della moodboard sono contenuto: il rosso Moodset non ci finisce sopra, salvo il segno di selezione.
- La tavola è **neutra**: fondo `--tavola`, nessuna forma decorativa.
- Testi brevi e concreti. Niente slogan, niente testo che spiega il design.
- Niente etichette tipo «Variante A» dentro le schermate.

## Le quattro viste (prove A, B, C)
Quattro file: `home.html`, `home-parola.html`, `direzione.html`, `editor.html`. Progettate per 1440x900 e corrette anche a 1280x720 e 1920x1080: nessuno scorrimento orizzontale, azione principale sempre visibile senza scorrere.

1. **home.html**: nome Moodset, frase «Scrivi una parola o un'emozione. Ti propongo 3 direzioni.», campo «Parola o emozione» con pulsante «Cerca», esempi calma, energia, nostalgia, lusso. Il manifesto domina la pagina. In un angolo un'icona discreta «Ferma animazioni».
2. **home-parola.html**: la stessa pagina con «nostalgia» già scritta. La parola è gigantesca dentro la composizione. Scrivendo nel campo, forme e parola si riorganizzano a ogni lettera con un movimento deciso (0,3-0,5 s): stessa parola, stessa disposizione. Regge da 1 a 40 caratteri. Il campo resta normale e leggibile.
3. **direzione.html**: «Scegli la direzione», le 3 direzioni di «nostalgia» come carte affiancate: mosaico delle 5 foto, nome, frase, fascia dei 5 colori con i codici. Nessuna finta interfaccia. La seconda carta è scelta, segnalata anche con testo e icona, non solo col colore. Cliccando un'altra carta la scelta cambia. Azioni sempre visibili: «Crea moodboard» (principale), «Altre 3», «Indietro».
4. **editor.html**: moodboard «nostalgia, Lato B» 16:9 il più grande possibile. In alto: annulla, ripeti, «Rimescola», «Cambia direzione», «Nuova parola». A destra un pannello con 3 schede funzionanti:
   - *Pezzo*: anteprima del pezzo selezionato, Cambia, Blocca (lucchetto), Carica una foto; per un colore anche codice modificabile e contrasto con testo nero e bianco.
   - *Composizione*: 4 miniature (Griglia aperta; Diagonale, Cuneo, Fascia chiuse, con «Si apre al prossimo PNG» sulla prima chiusa), scelta fra 4 font, pulsante «Sfida del giorno».
   - *Esporta*: «Scarica PNG» (principale), codici colore copiabili, «CSS», «SVG per Figma», «ASE per Adobe», «Salva e condividi».
   - Sempre in fondo al pannello: campo «Affina con una frase» e pulsante «Affina».
   Il clic su una foto o un colore della tavola la seleziona e aggiorna la scheda Pezzo.

Lo stesso linguaggio deve tenere insieme le quattro viste. In direzione ed editor lo stile fa un passo indietro: protagoniste le foto.

## Consegna
Scrivi **solo** nella tua cartella. Non toccare `src/`, `docs/`, `base/`, `package.json` né le altre cartelle; non eseguire build né test dell'app, non fare commit. Guarda ogni vista con screenshot a 1440x900, 1280x720 e 1920x1080 (Playwright è già in `node_modules`), criticala come farebbe un art director severo e correggi almeno due volte. Salva le immagini finali a 1440x900 nella tua cartella con lo stesso nome della vista, in `.png`. Alla fine rispondi in 10 righe al massimo: idea, cosa è riuscito, cosa resta debole.
