# MOODSET: registro dei bug e delle correzioni

Ricavato dal [registro delle decisioni](registro-decisioni.md), dalla [verifica finale](verifica-finale.md) e dalle conversazioni del progetto. Tutti gli interventi sono del 7 dicembre 2026.

## Corretti

| # | Problema | Trovato da | Correzione | Come è stato verificato |
|---|---|---|---|---|
| 1 | Nel file c'erano le foto di soli 8 temi su circa 80: «nostalgia», «energia» e «lusso» davano disegni basati sulle lettere | Gruppo, con un audit | Catalogo completato | Prova automatica su 1354 parole e 20.310 direzioni: sempre 5 foto e 5 colori diversi |
| 2 | Il PNG poteva avere il nome di una moodboard e il contenuto di un'altra | Gruppo, con un audit | Il PNG nasce da una copia fatta al clic | Download rallentato e cambio di moodboard a metà |
| 3 | Nei campioni, codice e nome avevano un ordine diverso per le tecnologie assistive (WCAG 2.5.3) | Gruppo, con un audit | Stesso ordine ovunque | Controllo del codice; **non provato con un lettore di schermo** |
| 4 | Le animazioni facevano scorrere la pagina di lato a 320 px | Claude, in verifica | Movimento tagliato ai bordi | Prove a 320, 768, 1440 e 1920 px |
| 5 | Il quiz scriveva «1 domande» | Claude, in verifica | Singolare corretto | Controllo del testo finale del quiz |
| 6 | Il quiz prometteva «Domani una nuova sfida» con domande fisse | Gruppo | 4 serie che ruotano con la data; testo corretto | 12 domande provate; calcolo della rotazione su 400 giorni |
| 7 | Le anteprime di interfaccia uscivano quasi sempre nere | Claude, guardando le schermate | Fondo scuro solo per palette davvero scure | Schermate e contrasto su 20.404 palette |
| 8 | Le anteprime delle 3 schede non erano allineate | Claude, guardando le schermate | Spazio fisso per la descrizione | Schermate |
| 9 | I campioni avevano altezze diverse quando il nome andava a capo | Claude, guardando le schermate | Spazio fisso per codice e nome | Schermate |
| 10 | Una fonte della ricerca non si apriva (errore di certificato) | Claude, nel ricontrollo | Fonte tolta | Link ricontrollati |

## Aperti

| Gravità | Problema | Decisione |
|---|---|---|
| Alta | Marchi leggibili nelle foto di «nostalgia»; le altre foto non ricontrollate | Il 7/12 il gruppo ha deciso di tenerle **per ora** |
| Media | Online le direzioni arrivano dopo diversi secondi | Aprire il link prima della demo |
| Media | Con finestre alte meno di circa 840 px «Crea moodboard» resta sotto la parte visibile | Non corretto |
| Media | A 320 px si scorre molto prima di «Crea moodboard» | Non corretto |
| Bassa | La casella che simula un errore di download è visibile a chi prova il tool | Non corretto |
| Bassa | L'anteprima di interfaccia ha lo stesso testo nelle 3 schede | Non corretto |
| Bassa | 116 anteprime curate su 120 hanno fondo chiaro | Non corretto |
| Bassa | A 320 px «Ferma animazioni» copre parte della fascia geometrica | Non corretto |
