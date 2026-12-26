# MOODSET: stato del progetto

Aggiornato al 26 dicembre 2026 (v3). Il nome di lavoro era «Generatore UI mood». Ricerca e percorso sono quelli del 7 dicembre.

## 1. A che punto siamo

| Fase | Stato |
|---|---|
| Ricerca su servizi esistenti | Fatta, fonti ricontrollate il 7/12: vedi [ricerca-ux.md](ricerca-ux.md) |
| Utente, bisogno, interazione centrale | Definiti |
| Meccaniche di gamification | Scelte; nel tool ci sono il quiz e lo sblocco delle composizioni |
| Carta stile | Costruttivismo russo: in pieno nell'interfaccia v3, tavola e PNG neutri. [Riferimenti](../../archivio/riferimenti-stile/) |
| Design system | Scritto: [design-system.md](../design/design-system.md) |
| Prototipo | **v3: app React con AI, in locale** ([architettura](../architettura.md)); v1 in [archivio/v1-file-singolo](../../archivio/v1-file-singolo/moodset.html) |
| Test con un altro gruppo | **Da fare**: scaletta e griglia in [test-utenti.md](../consegna/test-utenti.md) |
| Interviste con designer junior | **Non fatte** |
| Demo da 3 minuti | [demo.md](../consegna/demo.md), **da provare** |
| Pubblicazione | Online c'è la v2 (11/12). v3 **non pubblicata**: [deploy](../deploy.md) |
| Link per il docente | https://moodset-prototipo.vercel.app, **da inviare** |

## 2. Contesto del progetto

**Percorso:** Creative utility

**Utente:** graphic o brand designer junior che, all'inizio di un progetto, deve definire la direzione dell'identità visiva.

**Bisogno:** aiutiamo graphic e brand designer junior a definire la direzione visiva di un progetto senza perdere tempo in una ricerca dispersiva che non porta a una scelta.

**Segnale di successo** (proposta, **da confermare**): nel test, una persona scarica una moodboard in meno di 2 minuti senza aiuto e sa dire perché ha scelto quella direzione.

**Interazione centrale:** scrivi una parola o un'emozione, scegli una tra 3 direzioni, blocca o cambia colori e immagini e scarica la moodboard in un PNG 1920×1080 con massimo 5 colori e 5 immagini.

### Meccaniche di gamification

**Sfida del giorno**
- Quiz facoltativo di 3 domande su come costruire una moodboard, con una spiegazione dopo ogni risposta.
- 4 serie che ruotano in base alla data (12 domande in tutto).
- Obiettivo: imparare a fare scelte migliori e saperle motivare.
- Senza conto alla rovescia, serie da mantenere o penalità.
- Dopo 4 giorni le serie ricominciano.

**Sblocchi progressivi**
- Si parte con la composizione Griglia; ogni PNG diverso apre la successiva (Diagonale, Cuneo, Fascia).
- Obiettivo: dare un motivo per sperimentare e rendere visibili i progressi.
- Tutela: palette, immagini, font, modifiche e download sono disponibili da subito.

### Carta stile

Costruttivismo Russo. Lo stile veste l'interfaccia; tavola e PNG restano neutri, così parlano le immagini di chi usa il tool. Storia delle scelte nel [registro](../consegna/registro-decisioni.md).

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

**v3:** superati anche «nessun backend» (due funzioni su Vercel), «nessun localStorage» (il lavoro si salva) e «dati finti» (Gemini e Unsplash), oltre a «un solo file» e «nessuna libreria» (superati nella v2). Restano massimo 3 schermate, testi in italiano e WCAG 2.2 AA come obiettivo. Che l'esame accetti queste scelte **non è stato verificato**: va tenuto presente nella consegna.

## 3. Il prototipo

| Schermata | Contenuto |
|---|---|
| 1. Parola | Manifesto della parola, campo, 4 esempi, moodboard salvate |
| 2. Direzione | 3 carte: nome, 5 immagini, frase, 5 colori con i codici |
| 3. Moodboard | Editor con 4 composizioni, Blocca e Rimescola, esportazioni, Sfida del giorno |

Dettagli in [architettura](../architettura.md) e [flusso](flusso-schermate.md).

### Parole e immagini

- Con le chiavi configurate le direzioni di qualsiasi parola arrivano da Gemini, con foto Unsplash.
- La riserva è il catalogo: 1982 foto di pubblico dominio o CC0 ([crediti](../design/crediti-foto.md)), 40 parole con direzioni scritte a mano, 1354 parole riconosciute, disegni con avviso per le altre.

### Conteggio dei contenuti

La traccia indica «30-40 contenuti al massimo» senza dire cosa si conta: 40 parole curate, 120 direzioni, 1354 parole riconosciute, 1982 foto, 12 domande, e con l'AI le direzioni non hanno un numero fisso. Il gruppo ha deciso di non chiedere chiarimenti.

### Come è stato controllato

Vedi [verifica-finale.md](../consegna/verifica-finale.md).

### Limiti noti

- Unsplash in prova concede 50 richieste l'ora.
- Tempi online della v3 mai misurati: non è pubblicata.
- Volti e marchi delle foto del catalogo controllati in modo insufficiente.
- Il tool si usa al computer.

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

Proposte emerse dalla ricerca e a che punto sono:

- Spiegazione breve per ogni colore: non c'è (l'AI spiega la direzione nel suo insieme).
- Contrasto tra testo e colore: nell'editor, per il colore selezionato.
- Immagine propria: c'è.
- Etichette per chiarire il contesto della parola: non ci sono.

## 7. Materiali di stile

La cartella [archivio/riferimenti-stile](../../archivio/riferimenti-stile/) contiene immagini di riferimento sul Costruttivismo e questi font:

| Font | Licenza |
|---|---|
| ST Kosmolet (Construtivism, Futurism, Modernism) | Gratuita, anche per web e app; vietato venderlo o modificarlo ([readme](../../archivio/riferimenti-stile/st_kosmolet/readme.txt)) |
| Rodchenko | **Da verificare**: non ho trovato un file di licenza nella cartella |

Il tool non li usa. La v3 usa Archivo e Oswald per l'interfaccia, più Playfair Display e Space Mono per il titolo della tavola, dai pacchetti `@fontsource` serviti dal sito. Le immagini di riferimento sono solo ispirazione: i diritti non sono stati verificati.

## 8. Domande aperte

- Il problema del tempo perso esiste davvero per chi è junior?
- L'insight sulle spiegazioni va esteso ai singoli colori?

## 9. Prossimi passi

1. Fare i 5 minuti di test con un altro gruppo e compilare la griglia.
2. Provare la demo di 3 minuti.
3. Pubblicare la v3, aprire il link in una finestra anonima e da un altro computer, poi inviarlo ([deploy](../deploy.md)).
4. Controllare il tool con un lettore di schermo e un telefono vero.
5. Intervistare 5 designer junior.

### Traccia d'intervista

1. Raccontami l'ultima ricerca iniziale per un'identità visiva.
2. Quanto è durata, e quali strumenti hai usato?
3. In che momento è diventata confusa?
4. Come hai capito che la direzione era quella giusta, o che non lo era?
5. Cosa hai consegnato o mostrato alla fine, e a chi?
