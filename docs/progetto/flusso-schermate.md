# Generatore Mood: flusso, stati e testi

> **Documento di progettazione, precedente al prototipo.** Testi e comportamenti attuali sono nel [design system](../design/design-system.md); com'è fatta l'app oggi è in [architettura](../architettura.md).

## Rotte e differenze nella v2 (11 dicembre 2026)

Il flusso è rimasto lo stesso. Ogni schermata è una rotta, quindi ha un indirizzo.

| Schermata | Rotta | Differenze dal progetto qui sotto |
|---|---|---|
| 1 Parola | `/` | Titolo «Moodset»; pulsante «Cerca» (non «Cerca 3 direzioni →»); la Sfida e gli sblocchi non sono più qui ma nella schermata 3 |
| 2 Direzione | `/direzione` | Titolo «Scegli la direzione»; pulsanti «Crea moodboard», «Altre 3» e «Indietro»; «✓ Scelta» è un segno con icona |
| 3 Moodboard | `/moodboard` | Il pannello a destra raccoglie sblocchi e Sfida del giorno; il pulsante è «Scarica PNG»; «Cambia direzione» e «Nuova parola» al posto di «Nuova moodboard» |

Aprire `/direzione` o `/moodboard` senza aver fatto il percorso rimanda a `/`, perché lo stato è solo in memoria. Il parametro `?essenziale` si conserva nel passaggio da una rotta all'altra. Testi, etichette in maiuscolo («PASSO 1 DI 3»), frecce e segni testuali citati sotto sono quelli della bozza: nella v2 niente maiuscolo e le icone sono di `lucide-react`. Il frame Figma resta il riferimento della bozza, non del codice.

Base grafica: schermata Figma "Schermata 1 Parola" (header geometrico, corpo "Adattata", linguette a destra).
File: https://www.figma.com/design/AEKp47a4dDin8mtlHSiexH

Flusso: **1 Parola → 2 Direzione → 3 Moodboard**. Gli stati sono varianti della stessa schermata, non schermate in più.

## Schermata 1: Parola

| Voce | Contenuto |
|---|---|
| Obiettivo | Dire da quale idea partire |
| Contenuti | Header, titolo, campo parola, 4 esempi, Sfida del giorno, avanzamento sblocchi, linguette |
| Azione principale | **Cerca 3 direzioni →** |
| Azioni secondarie | Scegliere un esempio; **Inizia il quiz** |
| Cosa succede dopo | Parola riconosciuta: schermata 2. Altrimenti: errore sotto il campo |

**Testi**
- Etichetta: PASSO 1 DI 3
- Titolo: Da quale parola partiamo?
- Testo: Scrivi una parola o un'emozione. Ti propongo 3 direzioni: potrai cambiare ogni dettaglio.
- Campo: Parola o emozione · segnaposto "Es. nostalgia"
- Esempi: Oppure parti da un esempio · calma, energia, nostalgia, lusso
- Sfida: Sfida del giorno · "3 domande sulla coerenza di una moodboard. Facoltativa, vale per oggi." · Inizia il quiz
- Sblocchi: Prossimo sblocco · "3 moodboard su 4. La prossima apre nuovi font."

**Stati**
- **Vuoto (primo utilizzo):** "Prima volta qui? Scrivi una parola o scegli un esempio." · Sblocchi: "0 moodboard su 4. Con 4 si aprono nuovi font."
- **Successo:** si passa alla schermata 2.
- **Errore, campo vuoto:** "Scrivi una parola o scegli un esempio per continuare."
- **Errore, parola sconosciuta:** "Non ho ancora direzioni per «pioggia». In questa demo prova: calma, energia, nostalgia, lusso."

## Meccanica 1: Sfida del giorno

**Dove compare:** schermata 1, riquadro a destra. Al clic su "Inizia il quiz" il quiz prende il posto della colonna principale.

- Etichetta: SFIDA DEL GIORNO · DOMANDA 1 DI 3
- Domanda: Hai cinque colori molto accesi. Come crei una gerarchia?
- Risposte: "Uso tutti i colori nella stessa quantità" · "Scelgo un colore dominante e uso gli altri come accenti" (giusta) · "Aggiungo un sesto colore"
- Azione principale: **Conferma risposta**, poi **Prossima domanda →**
- Azione secondaria: Chiudi la sfida
- Risposta giusta: "Giusto. Un colore dominante guida l'occhio; gli accenti funzionano perché sono pochi."
- Risposta sbagliata: "Non proprio. Se tutto ha lo stesso peso, niente guida l'occhio: scegli un colore dominante."
- Fine: "Sfida completata: 2 risposte giuste su 3. Domani ne trovi una nuova."

Le domande 2 e 3 sono ancora da scrivere.

## Schermata 2: Direzione

| Voce | Contenuto |
|---|---|
| Obiettivo | Scegliere l'interpretazione più vicina |
| Contenuti | 3 direzioni, ciascuna con nome, una riga di spiegazione, 5 colori e 3 anteprime |
| Azione principale | **Costruisci la moodboard →** |
| Azioni secondarie | Scegli (su ogni direzione); ← Cambia parola; Proponi altre 3 |
| Cosa succede dopo | Si apre la schermata 3 con la direzione scelta |

**Testi**
- Etichetta: PASSO 2 DI 3
- Titolo: Quale direzione per «nostalgia»?
- Testo: Scegli la più vicina. Potrai cambiare ogni dettaglio.
- Direzioni: "Pellicola: toni caldi e sbiaditi, come una vecchia foto." · "Sera lunga: blu e viola, un ricordo che si allontana." · "Cameretta: colori giocosi, l'infanzia vista da vicino."
- Pulsanti: Scegli · ✓ Scelta

**Stati**
- **Vuoto:** non previsto, si arriva solo con tre proposte.
- **Successo:** direzione segnata con "✓ Scelta" e messaggio "Hai scelto Pellicola."
- **Errore:** "Scegli una direzione prima di continuare."

## Schermata 3: Moodboard

| Voce | Contenuto |
|---|---|
| Obiettivo | Rifinire la direzione e portarsi via il risultato |
| Contenuti | Anteprima 16:9 con 5 immagini, 5 colori con codice e parola; pannello dell'elemento selezionato; extra |
| Azione principale | **Scarica PNG 1920×1080** |
| Azioni secondarie | Approva; Cambia; ← Cambia direzione; Nuova moodboard |
| Cosa succede dopo | Parte il download e il contatore degli sblocchi avanza |

**Testi**
- Etichetta: PASSO 3 DI 3
- Titolo: La tua moodboard
- Testo: «nostalgia» · Pellicola. Approva ciò che funziona, cambia il resto.
- Pannello: "Selezionato: immagine 2" · Approva · Cambia
- Extra bloccato: "Nuovi font: si aprono con la 4ª moodboard."

**Stati**
- **Vuoto (extra non ancora aperto):** messaggio di extra bloccato.
- **Successo:** "Moodboard scaricata. Cerca «moodboard-nostalgia.png» nei download."
- **Errore:** "Non sono riuscito a creare l'immagine. Il tuo lavoro è ancora qui: riprova." · **Riprova il download**

L'approvazione non è obbligatoria per scaricare.

## Meccanica 2: Sblocchi progressivi

**Dove compare**
- **Avanzamento:** schermata 1, riquadro "Prossimo sblocco"; schermata 3, riquadro "Extra".
- **Momento dello sblocco:** schermata 3, subito dopo il primo download riuscito della 4ª moodboard.

Messaggio: "Sblocco! 4 moodboard completate: ora puoi usare nuovi font." · **Prova i nuovi font**

Scaricare di nuovo la stessa moodboard non fa avanzare il contatore. In caso di errore il contatore resta fermo.

## Frame in Figma

| Frame | Stato |
|---|---|
| 1A | Parola, primo utilizzo |
| Schermata 1 Parola (base, 1B) | Parola, pronta |
| 1C | Parola, errore |
| 1D | Parola, Sfida del giorno con risposta giusta |
| 2A | Direzione scelta |
| 2B | Direzione, errore |
| 3A | Moodboard, rifinitura |
| 3B | Download riuscito e sblocco |
| 3C | Errore nel download |
