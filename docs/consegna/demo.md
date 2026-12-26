# MOODSET: demo da 3 minuti

Slot di 4 minuti: 3 di demo, 1 di feedback. Si mostra l'app, non le slide. I tempi sono previsti, non misurati: provate almeno due volte con il cronometro e cambiate le frasi finché suonano vostre.

## Chi fa cosa

| Ruolo | Nome |
|---|---|
| Research & Product Lead | |
| UX & Gamification Designer | |
| Visual & Motion Designer | |
| AI Builder & QA | |

Se siete meno di quattro, qualcuno prende due ruoli.

## Prima di cominciare
- [ ] Controllate quale versione è online: la v3 va pubblicata, prima di allora il link mostra la v2 ([deploy](../deploy.md)).
- [ ] Usate un computer: sul telefono Moodset mostra solo l'invito e le moodboard condivise.
- [ ] Aprite una finestra anonima. Così la sessione è vuota e gli sblocchi partono da «Aperte 1 di 4».
- [ ] Provate una volta sul link la parola della demo: la risposta dell'AI resta in memoria per 24 ore e in sala arriva prima.
- [ ] Barra dei download senza file di altre prove.
- [ ] Tenete pronti i PNG di [docs/portfolio](../portfolio/) e l'app in locale (`npm run dev`) come riserva.

## Scaletta

### 0:00–0:30 · Research: utente e bisogno
*Sullo schermo: la home.*

> «Moodset è per chi fa grafica da poco. Apri un progetto, cerchi immagini, salvi tutto, e alla fine una direzione non ce l'hai. Questa è la nostra ipotesi, con le interviste non l'abbiamo ancora verificata. Una cosa però l'abbiamo capita guardando ColorMagic, Pinterest e Spotify: la stessa emozione si legge in modi diversi. Quindi di direzioni ne diamo tre, e scegli tu.»

### 0:30–1:45 · AI Builder: demo dal vivo

| Tempo | Fate | Dite |
|---|---|---|
| 0:30 | Scrivete **malinconia di novembre**, piano | «La parola diventa il manifesto mentre la scrivo.» |
| 0:40 | **Cerca** | «Gemini propone tre letture, le foto arrivano da Unsplash.» |
| 0:50 | Indicate le tre carte, sceglietene una, **Crea moodboard** | «Stessa parola, tre atmosfere. Io prendo questa.» |
| 1:05 | Selezionate una foto, **Blocca**, poi **Rimescola** | «Questa mi piace e la blocco. Il resto cambia.» |
| 1:20 | **Scarica PNG**, poi **Prova Diagonale** nel messaggio | «Il primo PNG apre una composizione nuova.» |
| 1:35 | Scheda **Esporta** | «I colori escono pronti per Figma, per Adobe o in CSS.» |

### 1:45–2:20 · UX: le due meccaniche
*Sullo schermo: scheda Composizione.*

> «Le composizioni sono quattro e all'inizio ne vedi una. Ogni PNG diverso ne apre un'altra, quindi con tre sei a posto. Ci serve perché chi è alle prime armi si ferma alla prima versione. Poi c'è la Sfida del giorno: tre domande, e ogni risposta ti spiega il perché.»

Poi la domanda della traccia, *come evitiamo il dark pattern?*

> «Niente serie da mantenere, niente tempo, niente punti da perdere. Se salti la sfida non succede nulla, e non conta per gli sblocchi. Da Duolingo abbiamo preso l'appuntamento breve. La serie no.»

### 2:20–2:40 · Visual: il linguaggio
*Sullo schermo: di nuovo la home, oppure il passaggio tra due schermate.*

> «Il riferimento è il Costruttivismo russo. Rosso, nero, carta, Oswald e forme piene. L'interfaccia può fare rumore, la moodboard no: lì il fondo è chiaro e l'unico gesto è il taglio delle foto. Abbiamo scelto questa strada perché ______.»

Riferimenti, se li chiedono: [manifesti e fonti](../design/riferimenti-stile.md).

### 2:40–3:00 · AI Builder: cosa è andato storto

> «Su tre richieste di fila, due sono tornate con un errore: Gemini era sovraccarico. Adesso l'app riprova da sola, e se non basta passa a un catalogo di foto nostro. Abbiamo imparato che ______.»

## Se avanza tempo o ve lo chiedono: altri errori
- «Bastava ricaricare la pagina e perdevi tutto. Ora il lavoro resta nel browser.»
- «Con Safari le foto caricate da te non si salvavano. Ce ne siamo accorti solo provando un altro browser.»
- «Doveva scartare le foto con i marchi e ne ha lasciate passare.»

Elenco completo: [registro dei bug](registro-bug.md).

## Domande probabili

| Domanda | Risposta |
|---|---|
| Quanti contenuti ci sono? La traccia ne indica al massimo 40 | «40 parole curate, con 120 direzioni. Il catalogo di riserva riconosce 1354 parole e ha 1982 foto. La traccia non dice cosa si conta.» |
| E se l'AI non risponde? | «Dopo circa sei secondi compare "Usa il catalogo". Se c'è un errore ci passa da sola.» |
| E una parola inventata? | «Con l'AI prova a interpretarla. Senza AI escono disegni fatti dal codice, e un avviso lo dice.» |
| È accessibile? | «Abbiamo controllato tastiera, focus, contrasto, zoom e riduzione del movimento. Con un lettore di schermo non l'abbiamo provato, quindi non dichiariamo la conformità completa.» |
| Le foto di chi sono? | «Di fotografi su Unsplash, con il nome scritto nel PNG. Quelle del catalogo sono CC0 o pubblico dominio, da Wikimedia Commons.» |
| Dove finiscono le mie foto? | «Restano nel tuo browser. Se condividi il link, al loro posto c'è un campo di colore.» |
| Si vedono dei marchi? | «In qualche foto sì, soprattutto in quelle di città.» |

## Se qualcosa si rompe

| Problema | Cosa fate |
|---|---|
| L'AI è lenta | **Usa il catalogo**, e lo raccontate: è previsto |
| Il link non si carica | App in locale, o le schermate in `docs/portfolio/` |
| Il download non parte | **Riprova**, poi un PNG già pronto |
| Lo sblocco non compare | Quel PNG era uguale a uno già scaricato: cambiate una foto e riscaricate |

## Dopo il pitch
- [ ] Una cosa che fareste diversamente usando Claude: ______
- [ ] Questionario finale compilato.
