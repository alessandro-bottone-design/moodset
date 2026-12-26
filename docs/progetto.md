# Il progetto

![Tre direzioni per la stessa parola](portfolio/04-direzioni.jpg)

## Il problema

All'inizio di un'identità visiva la ricerca di riferimenti si allarga in fretta, e chi è alle prime armi rischia di raccogliere immagini senza scegliere una direzione. Moodset parte da una parola, mette a confronto tre strade e chiede di sceglierne una.

**Per chi:** graphic e brand designer junior che devono definire una direzione visiva.

**Cosa ottiene:** una tavola 1920×1080 con cinque immagini e cinque colori, pronta da mostrare, più la palette in formato CSS, Figma e Adobe.

## Il percorso

1. **La parola.** La home la compone come un manifesto mentre la scrivi. Stessa parola, stesso manifesto.
2. **La direzione.** Tre proposte affiancate, con immagini, colori e una frase che dice l'idea. Se ne sceglie una sola.
3. **La moodboard.** Si blocca ciò che convince e si cambia il resto, con annulla e ripeti. Poi si scarica.

Le schermate sono tre, come chiedeva la traccia. Attese, errori e avvisi sono stati della stessa schermata.

## Le scelte di design

**Interfaccia forte, tavola neutra.** Lo stile assegnato era il Costruttivismo russo. Nell'interfaccia lo vedi in blocchi pieni, rosso in grande, Oswald maiuscolo, moduli geometrici. La tavola e il PNG hanno il fondo chiaro e nessuna decorazione, per lasciare spazio alle tue foto.

**Quattro composizioni.** Griglia, Diagonale, Cuneo e Fascia tagliano le stesse cinque foto in modi diversi. Schermo e PNG leggono la geometria dallo stesso file, quindi il file scaricato corrisponde a ciò che si vede.

![Le quattro composizioni della stessa moodboard](portfolio/06-composizioni.jpg)

**Gioco senza trucchi.** Ogni PNG diverso apre una composizione. La Sfida del giorno è un quiz facoltativo di tre domande con la spiegazione dopo ogni risposta. Non ci sono tempo, serie da mantenere o penalità, e il download è disponibile da subito.

**L'AI propone, tu scegli.** Gemini scrive le direzioni e le ricerche per le foto. Le decisioni restano a chi usa il tool: può bloccare, sostituire, caricare una sua immagine. Quando l'AI non risponde, o la quota gratuita finisce, l'app passa alle foto del catalogo e lo scrive.

**Accessibilità.** Tutto il percorso si fa da tastiera e con l'ingrandimento al 400%. Le animazioni si fermano con un pulsante e rispettano «riduci movimento».

## Dalla v1 alla v3

| Versione | Com'era |
|---|---|
| **v1**, 7 dicembre 2026 | Un solo file HTML da 88 MB, con le foto dentro. Era il vincolo della traccia |
| **v2**, 11 dicembre 2026 | Riscritta in React, aspetto più sobrio. Le foto diventano file separati |
| **v3**, 26 dicembre 2026 | Nuova interfaccia scelta fra quattro prove, editor a schede, quattro composizioni, direzioni con l'AI, salvataggio e link |

La v3 supera di proposito alcuni vincoli iniziali della traccia: file unico, nessun backend, nessun salvataggio nel browser.

## Cosa manca

- Test con designer junior veri e con un altro gruppo: **non fatti**. Il segnale da misurare è una moodboard scaricata in meno di 2 minuti senza aiuto.
- Prova con un lettore di schermo e su un telefono vero: **non fatta**. I test automatici usano un telefono emulato.

Ricerca, registri e materiale d'esame sono in [archivio](../archivio/documenti-esame/). Le schermate ad alta risoluzione sono in [portfolio](portfolio/).
