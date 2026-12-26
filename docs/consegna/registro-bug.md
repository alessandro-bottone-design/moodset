# MOODSET: registro dei bug e delle correzioni

Ricavato dal [registro delle decisioni](registro-decisioni.md), dalla [verifica finale](verifica-finale.md) e dalle conversazioni del progetto. Gli interventi da 1 a 10 sono del 7 dicembre 2026, l'11 dell'11 dicembre (v2), quelli dal 12 in poi della v3 (26 dicembre). «QA» e «Revisione grafica» sono agenti di Claude, non persone.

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
| 11 | **v1.** Parole come «constructor», «toString» o «__proto__» leggevano dal prototipo dell'oggetto del catalogo invece che dal catalogo | Porting a React (11/12) | Nel codice v2 la ricerca usa `Object.hasOwn` sia per le parole sia per le direzioni scritte a mano | 11/12/2026, test Playwright su v2: «constructor», «__proto__», «toString» e «hasOwnProperty» portano a 3 direzioni illustrate con l'avviso «non è nel catalogo» e alla tavola con 5 colori, senza errori in console. **Risolto** |
| 12 | **v2.** A 1440×900 e nelle finestre basse «Crea moodboard» restava sotto la parte visibile; a 320 px stava oltre 2200 px più in basso | Verifica v2 (11/12) | Barra fissa in basso nella schermata Direzione, agganciata da 480 px di altezza | 26/12, suite Playwright: ogni schermata sta nell'altezza a 1280×720. **Chiuso** |
| 13 | **v3.** A 320 px il messaggio dopo il download stringeva il testo in circa 50 px, copriva lo schermo e bloccava i clic | QA | Testo largo, pulsanti a capo | 26/12, test a 320 px nella suite |
| 14 | **v3.** Le composizioni chiuse avevano un nome accessibile diverso dal testo visibile | QA, axe | Il nome include il motivo («Si apre al prossimo PNG») | 26/12, axe nella suite |
| 15 | **v3.** Con il link di condivisione in vista, annullare da tastiera faceva perdere il focus | QA | Il focus torna a «Salva e condividi» | 26/12, `tests/tastiera.spec.ts` |
| 16 | **v3.** Il link appena creato nasceva fuori dalla parte visibile del pannello | QA | Il pannello scorre fino al link | 26/12, `tests/editor.spec.ts` a 1280×720 |
| 17 | **v3.** Un `localStorage` alterato (foto o temi fuori catalogo) poteva rompere la ripresa | Sviluppo | Dopo il caricamento del catalogo si scarta ciò che non esiste | 26/12, `tests/sessione.spec.ts` |
| 18 | **v3.** Il messaggio fisso copriva «Affina» a 320 px | Revisione grafica | Spazio riservato sotto il pannello | Controllo del codice |
| 19 | **v3.** Il taglio partiva dopo il cambio di schermata e le carte entravano dal nero; mentre si scriveva il manifesto diventava quasi nero | Revisione grafica | Il taglio copre il cambio; le carte non sfumano; i blocchi si aprono solo la prima volta | Controllo del codice |
| 20 | **v3.** Nomi di colore doppi e con maiuscole miste nella stessa palette | Revisione grafica | Doppioni distinti in chiaro e scuro; iniziale minuscola | Controllo del codice |
| 21 | **v3.** Sulla carta scelta il focus era nero su rosso | Revisione grafica | Contorno color carta | Controllo del codice |
| 22 | **v3.** Gemini sovraccarico: 2 richieste vere su 5 finite in errore | Prova con l'AI vera | Fino a 3 tentativi per gli errori temporanei; il registro riporta lo stato, il limite di Gemini risponde 429 | Prova con errori simulati (503 una, due e più volte, 429) e una ricerca vera riuscita |
| 23 | **v3.** In WebKit (Safari in navigazione privata) le foto proprie non si salvavano | Test su WebKit | Nell'archivio vanno i byte, non il `Blob` | Test su Chromium, Firefox e WebKit |
| 24 | **v3.** In Firefox «Riprova» falliva sempre dopo una foto arrivata rovinata | Test su Firefox | Dopo un guasto l'indirizzo cambia e la foto si riscarica | Test su Firefox |
| 25 | **v3.** Ricaricando entro 0,2 s dall'ultima modifica, la modifica si perdeva | Test automatico | La sessione si salva anche uscendo dalla pagina | Test automatico |
| 26 | **v3.** Annullando da tastiera mentre il focus era su «Copia link», il focus si perdeva | QA | Torna su «Salva e condividi» | Test automatico |

## Aperti (v3, 26 dicembre 2026)

| Gravità | Problema | Decisione o stato |
|---|---|---|
| Alta | Marchi leggibili in alcune foto del catalogo («nostalgia»: Polaroid, Odeon, Edison); il resto non ricontrollato | Deciso il 7/12: restano. Ora il catalogo è la riserva |
| Media | A 320 px i pezzi piccoli della tavola sono sotto 44 px (colori fino a circa 20×30) | Eccezione dichiarata in `tests/tastiera.spec.ts`: «Pezzo precedente» e «successivo» fanno la stessa cosa (WCAG 2.5.8) |
| Media | Le funzioni non limitano le richieste per utente, con 50 richieste Unsplash l'ora | Da decidere prima di pubblicare |
| Bassa | I crediti e i nomi dei colori dentro la tavola, ridotta a schermo, sono sotto 16 px; i nomi lunghi finiscono con «…» | Crediti e codici si ripetono nel pannello |
| Bassa | Foto del catalogo a 760×570: nei riquadri grandi si vede compressione | Limite noto |

Chiusi perché la funzione non c'è più: casella dell'errore simulato, anteprima di interfaccia (testo uguale e fondo chiaro), «Ferma animazioni» sopra la fascia. I tempi di caricamento online non sono mai stati misurati.
