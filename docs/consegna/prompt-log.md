# MOODSET: prompt log

Cinque richieste fatte a Claude, copiate dalle conversazioni del progetto (refusi compresi). `[…]` indica una parte tagliata. La numero 5 è il tentativo fallito.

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

> Ok adesso abbiamo sorteggiato la carta stile "Costruttivismo Russo" ([…tratti, tipografia, colore, rischi…]). Proponi 3 interpretazioni per la nostra app: una fedele ai riferimenti storici, una adattata alle esigenze del nostro utente, una spinta all'estremo. Per ciascuna: 3 aggettivi, tipografia con font di sistema o fallback, uso del colore, tono dei testi, un riferimento reale verificabile (designer, opera o prodotto, con anno) e un rischio di accessibilità. Non mescolare la carta con altri stili. Abbiamo raccolto reference sullo stile nella cartella:"stile-visivo".

- **Risultato:** tre interpretazioni, poi disegnate in Figma.
- **Scelta nostra:** la prima interfaccia, con più pattern geometrici.
- **Perché ha funzionato** (lettura di Claude, da confermare): chiedeva tre alternative confrontabili con gli stessi campi, compreso un rischio di accessibilità per ognuna.

## 4. Design system e primo prototipo (7 dicembre 2026)

> Ciao, abbiamo realizzato il Design System e le 3 schermate chiave del tool: […link Figma…] raccogli in design-system.md i colori con i codici HEX, i font, le dimensioni e le spaziature da dare a Claude per costruire l’app. Abbiamo scelto il nome del tool che si chiama:"MOODSET". e ti chiedo di fare un audit dettagliato del file Figma e di iniziare a creare il prototipo con queste regole:"Vincoli: […]". Fammi domande prima di iniziare. /plan

- **Risultato:** [design system](../design/design-system.md), [audit Figma](../design/audit-figma.md) e primo `moodset.html`.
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
