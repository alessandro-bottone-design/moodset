# MOODSET: stato del progetto

Aggiornato all'11 dicembre 2026, dopo la migrazione a React (v2). Il nome di lavoro era «Generatore UI mood». I contenuti di ricerca e di progetto sotto sono quelli del 7 dicembre; dove è cambiato qualcosa, c'è una nota «v2».

## 1. A che punto siamo

| Fase | Stato |
|---|---|
| Ricerca su servizi esistenti | Fatta, fonti ricontrollate il 7/12: vedi [ricerca-ux.md](ricerca-ux.md) |
| Utente, bisogno, interazione centrale | Definiti |
| Meccaniche di gamification | Scelte; nel tool ci sono il quiz e il primo sblocco |
| Carta stile | Scelta (Costruttivismo russo), poi **allentata nella v2**: vedi sotto. Riferimenti in [archivio/riferimenti-stile](../../archivio/riferimenti-stile/) |
| Design system | Scritto: [design-system.md](../design/design-system.md) |
| Prototipo | v1: file unico, ora in [archivio/v1-file-singolo](../../archivio/v1-file-singolo/moodset.html). **v2: app React, codice in `src/`** ([architettura](../architettura.md)) |
| Test con un altro gruppo | **Da fare**: scaletta e griglia in [test-utenti.md](../consegna/test-utenti.md) |
| Interviste con designer junior | **Non fatte** |
| Demo da 3 minuti | Scaletta in [demo.md](../consegna/demo.md), **da provare** |
| Pubblicazione | v1 pubblicata il 7/12. Per la v2: [deploy](../deploy.md), **da fare** |
| Link per il docente | https://moodset-prototipo.vercel.app, **da inviare** |

## 2. Contesto del progetto

**Percorso:** Creative utility

**Utente:** graphic o brand designer junior che, all'inizio di un progetto, deve definire la direzione dell'identità visiva.

**Bisogno:** aiutiamo graphic e brand designer junior a definire la direzione visiva di un progetto senza perdere tempo in una ricerca dispersiva che non porta a una scelta.

**Segnale di successo** (proposta, **da confermare**): nel test, una persona scarica una moodboard in meno di 2 minuti senza aiuto e sa dire perché ha scelto quella direzione.

**Interazione centrale:** scrivi una parola o un'emozione, scegli una tra 3 direzioni, approva o cambia colori e immagini e scarica la moodboard in un PNG 1920×1080 con massimo 5 colori e 5 immagini.

### Meccaniche di gamification

**Sfida del giorno**
- Quiz facoltativo di 3 domande su come costruire una moodboard, con una spiegazione dopo ogni risposta.
- 4 serie che ruotano in base alla data (12 domande in tutto).
- Obiettivo: imparare a fare scelte migliori e saperle motivare.
- Senza conto alla rovescia, serie da mantenere o penalità.
- Dopo 4 giorni le serie ricominciano.

**Sblocchi progressivi**
- Alla 4ª moodboard si aprono nuovi font per il titolo. La demo parte da 3 su 4.
- Obiettivo: dare un motivo per sperimentare e rendere visibili i progressi.
- Tutela: palette, immagini, modifiche e download sono disponibili da subito; si sbloccano solo extra stilistici.
- Impaginazione alternativa e texture erano proposte per gli sblocchi successivi: **non sono nel prototipo**.

### Carta stile

Costruttivismo Russo. Lo stile veste l'interfaccia del tool; palette e immagini generate seguono invece il mood scelto da chi usa il tool.

**v2 (11 dicembre 2026):** il gruppo ha scelto una direzione neutra. Restano del Costruttivismo la griglia rigida e gli angoli vivi (raggio 0); sono stati tolti il rosso dominante, il maiuscolo, i pattern animati, il taglio tra schermate, il timbro «APPROVATO» e le schegge. Il rosso c'è ancora, ma solo come accento. Motivi nel [registro delle decisioni](../consegna/registro-decisioni.md).

### Vincoli

Vincoli della traccia, validi per la v1:

- Un solo file HTML con CSS e JavaScript inline.
- Nessuna libreria o risorsa esterna, tranne font web con fallback di sistema.
- Nessun backend.
- Nessun localStorage o sessionStorage.
- Dati finti.
- Massimo 3 schermate.
- Testi in italiano.
- Accessibilità WCAG 2.2 livello AA.

**v2:** il gruppo ha scelto di superare i primi due vincoli (un solo file, nessuna libreria): ora l'app è Vite + React 19 + TypeScript + Tailwind v4 + shadcn/ui, con pacchetti e foto come file separati. Gli altri vincoli restano: nessun backend, nessun localStorage o sessionStorage, dati finti, massimo 3 schermate (ora tre rotte), testi in italiano, WCAG 2.2 AA come obiettivo. Che l'esame accetti questa scelta **non è stato verificato**: va tenuto presente nella consegna.

## 3. Il prototipo

| Schermata | Contenuto |
|---|---|
| 1. Parola | Campo per parola o emozione, 4 parole di esempio |
| 2. Direzione | 3 direzioni, ognuna con immagine, nome, frase, esempio di interfaccia e 5 colori con codice e nome |
| 3. Moodboard | Approva e Cambia su colori e immagini, download PNG, sblocco e Sfida del giorno |

Nella v2 le schermate sono le rotte `/`, `/direzione` e `/moodboard` ([flusso](flusso-schermate.md)).

### Parole e immagini

- 1982 foto di pubblico dominio o CC0, nel catalogo (v1: incorporate nel file; v2: file `public/foto/<id>.webp` caricati quando servono): [crediti](../design/crediti-foto.md). In `public/foto/` i file sono 1990, otto non sono usati.
- 40 parole principali con 3 direzioni scritte a mano.
- 1354 parole riconosciute in tutto (principali comprese); per le altre del catalogo le direzioni sono Chiara, Scura e Vivace.
- Una parola fuori catalogo mostra illustrazioni disegnate dal codice, con un avviso.
- Il tool non interpreta il significato: riconosce solo le parole scritte nel catalogo.

### Conteggio dei contenuti

La traccia indica «30-40 contenuti al massimo» senza dire cosa si conta: 40 parole curate, 120 direzioni, 1354 parole riconosciute, 1982 foto, 12 domande. Il catalogo è stato conservato; il gruppo ha deciso di non chiedere chiarimenti.

### Come è stato controllato

Risultati, critica di design e controlli ancora aperti sono in [verifica-finale.md](../consegna/verifica-finale.md).

### Limiti noti

- v1: il file pesava 88 MB e online le direzioni arrivavano dopo diversi secondi. v2: le foto arrivano solo quando servono; peso e tempi della v2 **da misurare**.
- I progressi durano solo finché la pagina resta aperta.
- Alcuni temi hanno poche foto (pittura, metallo, foglie, zen, oro, fuoco): «Cambia» si ripete prima.
- Volti e marchi sono stati controllati a vista, in modo insufficiente: nelle direzioni di «nostalgia» si leggono dei marchi.

## 4. Come siamo arrivati qui

| Passaggio | Decisione |
|---|---|
| Primo profilo proposto | Studente o junior designer che deve tradurre un brief in scelte visive |
| Prima correzione | Graphic o brand designer con esperienza, che perde tempo in una ricerca iniziale sconclusionata |
| Versione attuale | Graphic o brand designer **junior** |
| Prime meccaniche proposte | Cambi limitati e timbri di approvazione: **scartate** |
| Meccaniche attuali | Sfida del giorno e sblocchi progressivi |

Le altre decisioni sono nel [registro](../consegna/registro-decisioni.md).

Il "tempo perso" nella ricerca iniziale è un'**ipotesi**: non è ancora stato verificato con utenti.

## 5. La ricerca in sintesi

Dettagli, legenda delle fonti, esempi di gamification e limiti sono in [ricerca-ux.md](ricerca-ux.md). Aprite voi le pagine prima di citarle.

| Servizio | Tipo | Cosa fa bene | Frizione |
|---|---|---|---|
| [ColorMagic](https://colormagic.app/) | Concorrente diretto | Da una parola propone 3 palette e permette di rifinirle (prova diretta) | Annunci invadenti, nessuna spiegazione dei colori vista nella prova |
| [Pinterest](https://www.pinterest.com/) | Concorrente indiretto | Tante immagini da una parola, filtri a etichetta (prova diretta) | Molti [contenuti IA nei risultati](https://futurism.com/pinterest-ai-slop); accesso richiesto |
| [Spotify Prompted Playlist](https://newsroom.spotify.com/2026-01-22/prompted-playlists-expansion/) | Altro settore | [Spiega il perché](https://newsroom.spotify.com/2026-01-22/prompted-playlists-expansion/) di ogni brano scelto | [Il mood richiesto non sempre viene colto](https://www.whathifi.com/streaming-entertainment/music-streaming/i-trust-my-own-tastes-more-than-ai-spotifys-new-playlist-creation-tool-is-fun-but-it-cant-quite-beat-the-human-connection) |

### I 3 insight e dove sono finiti

| Insight | Nel prototipo? |
|---|---|
| 1. Far scegliere tra più interpretazioni di un'emozione | Sì: le 3 direzioni |
| 2. Spiegare il perché di ogni scelta | In parte: una frase per le direzioni scritte a mano e le spiegazioni del quiz; non per i singoli colori |
| 3. Chiarire il contesto con etichette (epoca, materiale, luogo) | **No** |

La ricerca è stata fatta prima di definire l'utente.

## 6. Bisogni emersi, non nel prototipo

Sono proposte da valutare:

- Spiegazione breve per ogni colore scelto.
- Controllo del contrasto tra testo e sfondo nella palette.
- Caricamento di un'immagine propria.
- Etichette per chiarire il contesto della parola.

## 7. Materiali di stile

La cartella [archivio/riferimenti-stile](../../archivio/riferimenti-stile/) contiene immagini di riferimento sul Costruttivismo e questi font:

| Font | Licenza |
|---|---|
| ST Kosmolet (Construtivism, Futurism, Modernism) | Gratuita, anche per web e app; vietato venderlo o modificarlo ([readme](../../archivio/riferimenti-stile/st_kosmolet/readme.txt)) |
| Rodchenko | **Da verificare**: non ho trovato un file di licenza nella cartella |

Il tool non li usa. v1: Oswald e Archivo da Google Fonts. v2: Archivo per l'interfaccia, Oswald, Playfair Display e Space Mono (solo per il titolo della tavola, sbloccabili) dai pacchetti `@fontsource`, quindi serviti dal sito. Le immagini di riferimento sono solo ispirazione: i diritti non sono stati verificati.

## 8. Domande aperte

- Il problema del tempo perso esiste davvero per chi è junior?
- L'insight sulle spiegazioni va esteso ai singoli colori?

## 9. Prossimi passi

1. Fare i 5 minuti di test con un altro gruppo e compilare la griglia.
2. Provare la demo di 3 minuti.
3. Pubblicare la v2, aprire il link in una finestra anonima e da un altro computer, poi inviarlo ([deploy](../deploy.md)).
4. Controllare il tool con un lettore di schermo, un altro browser e un telefono.
5. Intervistare 5 designer junior.

### Traccia d'intervista

1. Raccontami l'ultima ricerca iniziale per un'identità visiva.
2. Quanto è durata, e quali strumenti hai usato?
3. In che momento è diventata confusa?
4. Come hai capito che la direzione era quella giusta, o che non lo era?
5. Cosa hai consegnato o mostrato alla fine, e a chi?
