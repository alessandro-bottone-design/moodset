# MOODSET: demo da 3 minuti

Slot di 4 minuti: 3 di demo, 1 di feedback. Si mostra l'app, non le slide. I tempi sono previsti, non misurati: provate almeno due volte con il cronometro e adattate le frasi al vostro modo di parlare.

## Chi fa cosa

| Ruolo | Nome |
|---|---|
| Research & Product Lead | |
| UX & Gamification Designer | |
| Visual & Motion Designer | |
| AI Builder & QA | |

Se siete meno di quattro, qualcuno prende due ruoli.

## Prima di cominciare
- [ ] Aprite https://moodset-prototipo.vercel.app **prima** del vostro turno: online le direzioni arrivano dopo diversi secondi.
- [ ] Ricaricate la pagina: il contatore deve tornare a 3 di 4, altrimenti lo sblocco non si vede.
- [ ] Finestra a tutto schermo, così «Crea moodboard» resta visibile.
- [ ] Barra dei download senza file di altre prove.
- [ ] Tenete pronti un PNG già scaricato e l'app in locale (`npm run dev`, oppure `npm run build && npm run preview`) come riserva se il link non va. La v1 `archivio/v1-file-singolo/moodset.html` si apre anche senza rete, ma è la versione vecchia.

## Scaletta

### 0:00–0:35 · Research: utente, bisogno, ricerca
*Sullo schermo: prima schermata.*

> «Progettiamo per chi fa grafica o branding da poco. All'inizio di un progetto la ricerca si disperde e non porta a una scelta: è la nostra ipotesi, non ancora verificata con interviste. Abbiamo guardato ColorMagic, Pinterest e le playlist a richiesta di Spotify. La cosa più utile: un'emozione ha più letture. Per questo non diamo un risultato solo, ma tre direzioni da confrontare.»

### 0:35–1:40 · AI Builder: demo dal vivo

| Tempo | Fate | Dite |
|---|---|---|
| 0:35 | Cliccate **nostalgia** | «Scrivo una parola o un'emozione.» |
| 0:45 | Indicate le anteprime | «Tre direzioni: foto, cinque colori e un esempio di interfaccia, per vedere se il testo si legge.» |
| 1:00 | Scegliete **Cameretta**, poi **Crea moodboard** | «Ne scelgo una.» |
| 1:10 | **Approva** un colore; selezionate un'immagine, **Cambia** | «Tengo ciò che funziona e cambio il resto.» |
| 1:25 | **Scarica PNG**, poi cambiate font | «Esce un PNG Full HD. Con la quarta moodboard si aprono nuovi font.» |

### 1:40–2:20 · UX: flusso e meccaniche
*Sullo schermo: pallini e Sfida del giorno.*

> «Il percorso è: parola, tre direzioni, modifica, PNG. Abbiamo due meccaniche.»

Poi i 30 secondi richiesti dalla traccia (*perché aiuta il nostro utente, e come evitiamo il dark pattern?*):

> «La Sfida del giorno aiuta chi è junior a motivare le scelte: tre domande, ognuna con la spiegazione. Gli sblocchi invogliano a provare più direzioni. Per non farne una trappola: il quiz è facoltativo, non ci sono serie da mantenere, tempo o penalità, e si sblocca solo un font. Colori, immagini e download sono disponibili da subito. Da Duolingo abbiamo preso l'appuntamento breve, non la serie.»

### 2:20–2:40 · Visual: direzione e token
*Nota v2: questo passaggio descrive la v1 e va **riscritto**. Ora la palette è carta, nero e grigi caldi con un solo accento rosso, c'è un solo font (Archivo) e restano gli angoli vivi.*

*Sullo schermo: la moodboard.*

> «La carta stile era il Costruttivismo russo. Tre colori di interfaccia: rosso, nero, carta. Oswald per i titoli, Archivo per i testi, angoli vivi. Nero su rosso non si usa mai per il testo: il contrasto è 2,94 a 1. Abbiamo scelto questa interpretazione perché ______.»

Riferimenti, se li chiedono: [manifesti e fonti](../design/riferimenti-stile.md).

### 2:40–3:00 · AI Builder: cosa è andato storto
> «Abbiamo chiesto "qualsiasi parola, con foto nuove", ma i vincoli vietano risorse esterne. La prima versione aveva le foto di soli 8 temi e "nostalgia" produceva disegni fatti di lettere. Abbiamo imparato che ______.»

## Se avanza tempo o ve lo chiedono: altri errori dell'IA
- «Il download poteva dare il PNG di una moodboard con il nome di un'altra.»
- «Il quiz prometteva una nuova sfida il giorno dopo, ma le domande erano sempre le stesse.»
- «Doveva scartare le foto con marchi e ne ha lasciati passare di leggibili.»

Elenco completo: [registro dei bug](registro-bug.md).

## Domande probabili

| Domanda | Risposta |
|---|---|
| Quanti contenuti ci sono? La traccia ne indica al massimo 40 | «40 parole curate, con 120 direzioni; in tutto riconosce 1354 parole e usa 1982 foto. La traccia non dice cosa si conta.» |
| E se scrivo una parola qualsiasi? | Mostratelo con «zorbo»: disegni generati e un avviso che lo dichiara |
| È accessibile? | «Abbiamo controllato tastiera, focus, contrasto, 320 px e riduzione delle animazioni. Non l'abbiamo provato con un lettore di schermo: non dichiariamo la conformità completa.» |
| Le foto da dove vengono? | Wikimedia Commons, CC0 o pubblico dominio: crediti allegati |
| Si vedono dei marchi? | «Sì, in alcune foto: il controllo non li ha fermati e per ora le abbiamo lasciate.» |
| Perché 88 MB? | Era la v1: tutto in un file. Nella v2 le foto sono file separati caricati quando servono (pesi da misurare) |

## Se qualcosa si rompe

| Problema | Cosa fate |
|---|---|
| Il link non si carica | Avviate l'app in locale (`npm run dev`) o mostrate il PNG già scaricato. In extremis, `archivio/v1-file-singolo/moodset.html` funziona senza rete, ma è la v1 con un altro stile |
| Il download non parte | «Riprova»; poi mostrate il PNG già scaricato |
| Lo sblocco non compare | Ricaricate: serve una moodboard non ancora scaricata |

## Dopo il pitch
- [ ] Una cosa che fareste diversamente usando Claude: ______
- [ ] Questionario finale compilato.
