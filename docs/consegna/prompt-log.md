# MOODSET: prompt log

Sei richieste fatte a Claude, copiate dalle conversazioni del progetto (refusi compresi). `[…]` indica una parte tagliata. La numero 5 è il tentativo fallito; la 6 è dell'11 dicembre e non è copiata parola per parola.

Prima di consegnare: rileggete la colonna dei fatti e aggiungete, se volete, cosa avete controllato voi.

## 1. Ricerca sui servizi esistenti (3 dicembre 2026)

> Sei un ricercatore UX. Cerca sul web 3 servizi reali di generatore di palette e mood per chi parte da una parola o un'emozione: un concorrente diretto, uno indiretto (risolve lo stesso bisogno in un altro modo) e uno di un settore diverso con un'idea trasferibile. Per ciascuno compila una tabella con: nome e link, cosa fa bene, pattern di interfaccia usati, una frizione documentata (recensioni di utenti, articoli) con il link alla fonte. Regole: segna ogni affermazione con [fonte] o [deduzione]. Se non trovi una fonte, scrivi "non verificato". Non inventare numeri né citazioni. Chiudi con 3 insight per il nostro progetto, ognuno collegato a una riga della tabella.

- **Risultato:** [ricerca UX](../progetto/ricerca-ux.md) su ColorMagic, Pinterest e Spotify, con 3 insight.
- **Cosa ha funzionato:** la richiesta di marcare fonti e deduzioni ha reso visibili i punti deboli.
- **Limite:** alcune pagine erano state lette tramite un assistente automatico, e una recensione era una fonte debole.

## 2. Utente, bisogno, interazione (3 dicembre 2026)

> Ok ora devi scrivere chi è l'utente in una frase e qual'è il bisogno, tipo:"aiutiamo [utente] a [obiettivo] senza [frizione]" e l'interazione centrale in una frase. Per realizzare questo: […scheda "Contesto del progetto" con percorso, vincoli e carta stile…]

- **Risultato:** le tre frasi che guidano il progetto, riportate nello [stato del progetto](../progetto/stato-progetto.md).
- **Cosa è cambiato dopo:** il profilo è passato da designer con esperienza a designer junior.
- **Perché ha funzionato** (lettura di Claude, da confermare): la richiesta dava già la forma della frase da completare e il contesto del progetto.

## 3. Tre interpretazioni dello stile (3 dicembre 2026)

> Ok adesso abbiamo sorteggiato la carta stile "Costruttivismo Russo" ([…tratti, tipografia, colore, rischi…]). Proponi 3 interpretazioni per la nostra app: una fedele ai riferimenti storici, una adattata alle esigenze del nostro utente, una spinta all'estremo. Per ciascuna: 3 aggettivi, tipografia con font di sistema o fallback, uso del colore, tono dei testi, un riferimento reale verificabile (designer, opera o prodotto, con anno) e un rischio di accessibilità. Non mescolare la carta con altri stili. Abbiamo raccolto reference sullo stile nella cartella:"stile-visivo" (oggi `archivio/riferimenti-stile/`).

- **Risultato:** tre interpretazioni, poi disegnate in Figma.
- **Scelta nostra:** la prima interfaccia, con più pattern geometrici.
- **Perché ha funzionato** (lettura di Claude, da confermare): chiedeva tre alternative confrontabili con gli stessi campi, compreso un rischio di accessibilità per ognuna.

## 4. Design system e primo prototipo (7 dicembre 2026)

> Ciao, abbiamo realizzato il Design System e le 3 schermate chiave del tool: […link Figma…] raccogli in design-system.md i colori con i codici HEX, i font, le dimensioni e le spaziature da dare a Claude per costruire l’app. Abbiamo scelto il nome del tool che si chiama:"MOODSET". e ti chiedo di fare un audit dettagliato del file Figma e di iniziare a creare il prototipo con queste regole:"Vincoli: […]". Fammi domande prima di iniziare. /plan

- **Risultato:** [design system](../design/design-system.md), [audit Figma](../design/audit-figma.md) e primo `moodset.html` (ora in `archivio/v1-file-singolo/`).
- **Cosa ha funzionato:** chiedere le domande prima di iniziare e ripetere i vincoli.
- **Limite:** il primo prototipo riconosceva solo poche parole di esempio.

## 5. Tentativo fallito: «qualsiasi parola, con foto nuove» (7 dicembre 2026)

> Ok ma sempre tenendo conto dei limiti:"Vincoli: […]" puoi fare in modo che posso scrivere qualsiasi parola chiave e si crei una moodboard fatta ad ok con foto nuove? Non possiamo fare un prototipo finto ma deve essere funzionante al 100%. Fammi domande. /plan

**Perché è fallito**

- La richiesta si contraddiceva con i vincoli: cercare foto nuove online richiede risorse esterne, vietate.
- Un primo piano divideva il tool in 4 file HTML: l'abbiamo rifiutato, perché il file deve essere uno solo.
- La prima versione consegnata conteneva solo le foto di 8 temi su circa 80: un controllo successivo ha trovato che «nostalgia», «energia» e «lusso» generavano disegni basati sulle lettere.

**Come l'abbiamo corretto:** un catalogo di foto di pubblico dominio dentro l'unico file, direzioni scritte a mano per 40 parole e, per le parole fuori catalogo, disegni con un avviso che lo dichiara.

**Cosa abbiamo imparato:** «funzionante al 100%» va tradotto in casi verificabili (quali parole, quali immagini, cosa succede quando una parola non c'è), e un risultato parziale va provato con le parole che si vogliono mostrare.

## 6. Migrazione a React, regole anti-slop, team di agenti (11 dicembre 2026)

Richiesta di sintesi: il testo originale non è copiato qui, da incollare se serve al docente.

> Migrare il tool da file unico a React + Vite + TypeScript; applicare regole anti AI-slop; fare debug; riordinare le cartelle; riscrivere la documentazione; pubblicare su GitHub e poi su Vercel.

- **Come è andata:** prima un piano con domande (migrazione completa, palette neutra più un solo accento, solo le librerie utili, tutto in repository), poi lavoro a fasi con agenti diversi: struttura e riordino con `git mv`, porting della logica, design anti-slop con controllo `npm run check:slop`, documentazione, debug e QA, deploy. Le fasi in parallelo toccavano file diversi.
- **Regole date a Claude:** spaziature in multipli di 8 da una scala fissa; una palette neutra e un solo accento; niente gradienti, ombre, glow; icone solo lucide-react; un solo font in due pesi; niente maiuscolo. Le regole sono diventate uno script, così non dipendono dalla memoria di chi guarda.
- **Cosa ha funzionato:** trasformare le regole di gusto in controlli verificabili; motivare per scritto le librerie scartate ([registro delle decisioni](registro-decisioni.md)).
- **Limite:** nessun esito di test o deploy della v2 è ancora registrato; vanno compilati a mano in [verifica-finale](verifica-finale.md) e [deploy](../deploy.md).

## 7. v3: manifesto, composizioni, AI (tra il 15 e il 26 dicembre 2026)

Richiesta di sintesi: il testo originale non è copiato qui, da incollare se serve al docente.

> Migliorare le tre schermate e il PNG, non perdere il lavoro ricaricando, alleggerire l'editor, dare più impaginazioni alla tavola. Portare il progetto a livello da portfolio.

- **Come è andata:** piano con domande; quattro prove di interfaccia in parallelo, poi la scelta; agenti con file separati (basi, schermate, controllo, correzioni, documenti).
- **Cosa ha funzionato:** scegliere su pagine vere prima di toccare l'app; un solo file di geometrie per schermo e PNG, confrontati da un test.
- **Limite:** nessun test con persone, nessuna prova con lettore di schermo o telefono vero. Cosa è stato verificato: [verifica-finale](verifica-finale.md).

