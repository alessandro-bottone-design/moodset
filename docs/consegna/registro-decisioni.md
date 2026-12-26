# MOODSET: registro delle decisioni

Solo decisioni effettivamente prese. Dove il motivo non è stato scritto, lo segno come **da completare**: aggiungetelo voi.

| Data | Decisione | Motivo | Alternative scartate |
|---|---|---|---|
| 3/12 | Utente: graphic o brand designer **junior** | Da completare | Studente o junior che traduce un brief; designer con esperienza |
| 3/12 | Interazione centrale: parola, 3 direzioni, rifinitura, PNG 1920×1080 con massimo 5 colori e 5 immagini | Arrivare a una scelta senza una ricerca dispersiva | Nessuna registrata |
| 3/12 | Gamification: Sfida del giorno e sblocchi progressivi, senza serie né penalità | Imparare a motivare le scelte e vedere i progressi, senza pressione | Cambi limitati; timbri di approvazione come premio |
| 3/12 | Stile: Costruttivismo Russo | Carta stile sorteggiata | Non applicabile |
| 3/12 | Interfaccia 1, con più pattern geometrici | Da completare | Le altre due interpretazioni |
| 3/12 | Massimo 3 schermate; gli stati sono varianti, non schermate in più | Vincolo del progetto | Nessuna registrata |
| 7/12 | Nome: MOODSET | Da completare | Generatore UI mood (nome di lavoro) |
| 7/12 | Nero su rosso mai per testo o per distinguere stati | Contrasto 2,94:1, sotto il minimo WCAG | Combinazione presente nelle prime bozze Figma |
| 7/12 | Foto incorporate nel file, solo CC0 o pubblico dominio | I vincoli vietano risorse esterne | Ricerca di foto online; foto di librerie con licenze più strette |
| 7/12 | Un unico file, `moodset.html` (superata l'11/12) | Vincolo del progetto | Piano con 4 file HTML, rifiutato |
| 7/12 | Catalogo di circa 2000 foto, anche se il file diventa pesante | Poter scrivere molte parole diverse | Catalogo di 120 foto |
| 7/12 | 40 parole con 3 direzioni scritte a mano; le altre riconosciute per colore | Scrivere a mano ogni parola possibile non è realistico | Testi generati per ogni parola |
| 7/12 | Parola fuori catalogo: disegni del codice con avviso visibile | Non fingere di capire il significato | Mostrare un errore; mostrare foto a caso |
| 7/12 | Controllo di volti e marchi affidato a Claude | Scelta del gruppo | Controllo anche da parte nostra |
| 7/12 | Il PNG viene creato da una copia della moodboard fatta al clic | Un download lento poteva mescolare due moodboard | Bloccare tutta la schermata |
| 7/12 | Codice e nome dei 5 colori visibili anche in schermata 2 | Poter confrontare le direzioni prima di scegliere | Solo strisce di colore |
| 7/12 | Animazioni costruttiviste, anche continue, con pulsante «Ferma animazioni» | Esperienza più viva, restando in WCAG 2.2 | Solo feedback minimi |
| 7/12 | Link per il docente: prima rimandato, poi GitHub Pages (vedi sotto) | Da completare | GitHub Pages, Netlify, file su Drive |
| 7/12 | Cartella riordinata in documenti, stile visivo e lavoro, senza cancellare nulla | Da completare | Da completare |
| 7/12 | Anteprima di interfaccia dentro ognuna delle 3 direzioni | Da completare | Una sola anteprima per la direzione scelta |
| 7/12 | Quiz con 4 serie che ruotano in base alla data | La frase «Domani una nuova sfida» non era vera con domande fisse; perché la rotazione: da completare | Tenere le domande fisse; rinominare la sfida |
| 7/12 | `index.html` completo di tutte le foto per GitHub Pages | Da completare | Versione leggera con le sole 40 parole curate |
| 7/12 | Aggiunte critica di design, framework, errori di Claude e segnale di successo | La traccia li chiede o li premia | Consegnare solo l'elenco iniziale |
| 7/12 | Non chiediamo al docente come si contano i «30-40 contenuti» né se valgono revisione incrociata e carta imprevisto | Da completare | Inviare la domanda al docente |
| 7/12 | Le foto con marchi visibili per ora restano | Da completare | Sostituirle |
| 7/12 | Pubblicare tutta la cartella su un repository GitHub pubblico e l'app su Vercel | Da completare | Solo l'app; app e documenti; GitHub Pages |
| 10/12 | Versione essenziale nello stesso file: senza pattern né animazioni, con un pulsante «Versione essenziale» o l'indirizzo `?essenziale`; quiz, sblocchi, anteprime e colori restano | Da completare | Secondo file HTML; sostituire la versione completa; togliere anche gamification, anteprime e identità visiva |
| 10/12 | Il pattern non si taglia mai: solo moduli interi; la colonna si adatta ai moduli (a gradini di un modulo) e il lato del modulo segue l'altezza dello schermo | Da completare | Colonna fissa con moduli che cambiano misura; moduli tagliati dal bordo come prima |
| 11/12 | Migrazione completa dal file unico a React + Vite + TypeScript + Tailwind v4 + shadcn/ui. I vincoli d'esame «un solo file HTML» e «nessuna libreria» sono superati per scelta del gruppo | Il file da 88 MB era difficile da modificare, da aprire e da pubblicare; i componenti Radix di shadcn sono accessibili. **Che il docente accetti il cambio: non verificato** | Restare sul file unico e ripulirlo |
| 11/12 | La v1 resta: `archivio/v1-file-singolo/` e tag git `v1-file-singolo` | Poter tornare indietro e mostrare il percorso | Cancellarla |
| 11/12 | Regole anti-slop controllate da `npm run check:slop`: spaziature solo multipli di 8 da una scala fissa (8, 16, 24, 32, 48, 64, 96); una sola palette neutra (carta #E8DFCB, nero #1A1714, grigi caldi) e un solo accento rosso #BE2419, per l'azione principale e lo stato selezionato; niente gradienti, ombre, glow; icone a linea solo da lucide-react al posto di emoji e simboli; un solo font d'interfaccia (Archivo) in due pesi (400, 700); niente maiuscolo | Evitare un'interfaccia che somigli a un template generato; avere regole verificabili da uno script e non solo dal giudizio | Regole solo scritte nel design system; tenere i pattern e il maiuscolo |
| 11/12 | Carta stile: dal Costruttivismo Russo (rosso, maiuscolo, pattern animati) a una direzione neutra. Del Costruttivismo restano la griglia rigida e il raggio 0. Tolti i pattern SVG, il taglio tra schermate, il timbro «APPROVATO» e le schegge | Meno rumore visivo; rosso solo dove serve; il movimento diventa un'entrata sobria | Tenere la v1 grafica |
| 11/12 | Font del titolo della tavola: Archivo 700 di default; alla 4ª moodboard si sbloccano Oswald, Playfair Display e Space Mono, un peso ciascuno | Lo sblocco resta un extra stilistico; un solo peso tiene leggero il caricamento | Un font in più per l'interfaccia |
| 11/12 | Skill di revisione impeccable e taste-skill installate nel progetto (`.claude/skills/`), non come dipendenze dell'app. Le immagini d'esempio di taste-skill sono in `.gitignore` | Strumenti per le revisioni (audit, critica, controllo dei testi) | Installarle a livello utente |
| 11/12 | Repository: tutto resta versionato, riordinato con `git mv`; nessuna riscrittura della cronologia | Si conserva la storia dei file e del lavoro | Pulire la cronologia |
| 15/12 | Si torna al linguaggio del Figma, superando la riga dell'11/12 sulla carta stile e sul maiuscolo: pattern costruttivisti animati (fermi in versione essenziale), titoli Oswald 700 maiuscolo, pulsanti rossi Oswald con stati, barra a 3 punti con «sei qui», cornici direzione con «Scelta», badge a 4 punti. `check:slop` non vieta più maiuscolo, Oswald 700 e pattern SVG; restano scala delle spaziature, palette e icone lucide | L'app deve essere fedele al file Figma del gruppo (`AEKp47a4dDin8mtlHSiexH`); la revisione dell'11/12 aveva tolto proprio quel linguaggio | Tenere la direzione neutra |
| 15/12 | «Salva e condividi» registra nel browser le ultime 10 moodboard salvate con `localStorage`. Il link contiene la copia della tavola e si apre anche su un altro dispositivo | Riaprire le tavole dal proprio browser e condividerle senza account | Aggiungere un database per la cronologia e i link |
| 26/12 | **v3.** Interfaccia: Costruttivismo spinto con Oswald maiuscolo e rosso in blocchi grandi; Figma come punto di partenza | Le tre schermate e il PNG convincevano poco | Direzione neutra dell'11/12 |
| 26/12 | Prima di toccare l'app, quattro prove in HTML; scelta la prova B (blocchi) per le schermate e le tavole D per le composizioni | Confrontare strade diverse su pagine vere. Perché proprio B: da completare | Diagonale (A), Fotomontaggio (C) |
| 26/12 | Home: manifesto che si compone con la parola | Mostrare subito il legame tra parola e immagine | Home con solo campo ed esempi |
| 26/12 | Tavola e PNG neutri: fondo chiaro, nessuna forma decorativa | L'impatto deve venire dalle foto di chi usa il tool | Decorazioni costruttiviste anche sul PNG |
| 26/12 | Quattro composizioni da un solo file di geometrie; Griglia aperta, le altre al 1°, 2° e 3° PNG diverso | Una sola impaginazione non bastava; schermo e PNG non possono divergere | Font sbloccati alla 4ª moodboard con contatore che partiva da 3 |
| 26/12 | I quattro font del titolo sono liberi | Lo sblocco premia ora le composizioni | Tenerli chiusi |
| 26/12 | «Blocca» e «Rimescola» al posto di «Approva» | Dire cosa fa il comando: il pezzo resta mentre gli altri cambiano | Approva |
| 26/12 | Editor: tavola e pannello a 3 schede, annulla e ripeti, foto e colori propri, esporta palette | Troppi comandi in vista; il risultato deve uscire anche verso Figma e Adobe | Tutti i comandi insieme |
| 26/12 | Il lavoro si salva nel browser (sessione, ultime 10 moodboard, foto proprie in IndexedDB). Supera il vincolo «nessun localStorage» | Ricaricare cancellava tutto. **Che il docente accetti: non verificato** | Solo memoria; account e database |
| 26/12 | Direzioni con Gemini e foto Unsplash tramite due funzioni su Vercel; il catalogo resta come riserva. Superano «nessun backend» e «dati finti» | Rispondere a qualsiasi parola, anche senza chiavi o a limite finito. **Che il docente accetti: non verificato** | Solo catalogo; chiavi nel browser |
| 26/12 | Prima ricerca in `GET`, conservata 24 ore dalla rete di Vercel | Il limite di Unsplash è di 50 richieste l'ora | Solo `POST` |
| 26/12 | Al telefono invito e moodboard condivisa in sola lettura; il telefono si riconosce da tocco e schermo piccolo | L'editor non sta in quello spazio; chi ingrandisce al 400% al computer deve poterlo usare | Editor ridotto; soglia sulla sola larghezza |
| 26/12 | Via dalla vista l'errore simulato e il pulsante «Versione essenziale» (`?essenziale` resta); «Ferma animazioni» diventa un'icona | Erano strumenti di prova o di consegna, non di chi usa il tool | Lasciarli |

### Librerie scartate (11/12)

| Libreria | Perché no |
|---|---|
| GSAP | Fa lo stesso lavoro di Motion, che c'è già |
| Lenis | Le schermate quasi non scorrono; per lo scorrimento morbido peggiora tastiera e lettori di schermo |
| React Three Fiber / Three.js | Nessuna funzione nel flusso; aggiunge peso e rischio di slop |

Librerie scelte: React 19, Vite, TypeScript, Tailwind v4, shadcn/ui (Radix), lucide-react (unica libreria di icone), Motion (ingresso delle carte), React Router 7 (tre rotte, link condivisibili), `@google/genai` (direzioni, solo nelle funzioni su Vercel).

Le righe del 7 e 10 dicembre sopra sono decisioni della v1: quelle sul file unico, sulle foto incorporate, sulle animazioni costruttiviste e sui pattern sono state superate dalle righe dell'11/12, a loro volta riviste il 15/12 e il 26/12: per la v3 valgono le righe del 26/12.

## Cosa ha proposto o fatto Claude, e cosa è stato scartato o corretto

Solo episodi ritrovati nella conversazione o nei file del progetto. La colonna «Perché» vuota o «da completare» è vostra.

| Data | Claude | Scartato o corretto | Chi se n'è accorto | Perché |
|---|---|---|---|---|
| 3/12 | Ha proposto come meccaniche «cambi limitati» e «timbri di approvazione» | Scartate, sostituite da Sfida del giorno e sblocchi | Gruppo | Da completare |
| 3/12 | Ha proposto tre interpretazioni dello stile | Scelta la prima, chiedendo più pattern geometrici | Gruppo | Da completare |
| 7/12 | Ha proposto un piano con 4 file HTML | Rifiutato: un file solo | Gruppo | Il vincolo chiede un unico file |
| 7/12 | Ha consegnato il file con le foto di soli 8 temi su circa 80: «nostalgia», «energia» e «lusso» davano disegni basati sulle lettere | Catalogo completato | Gruppo, con un audit | La demo non corrispondeva al design system |
| 7/12 | Il download poteva dare il PNG di una moodboard con il nome di un'altra | Il PNG nasce da una copia fatta al clic | Gruppo, con un audit | Risultato sbagliato e silenzioso |
| 7/12 | Nei campioni, codice e nome avevano un ordine diverso per le tecnologie assistive | Stesso ordine ovunque | Gruppo, con un audit | WCAG 2.5.3 |
| 7/12 | Le animazioni facevano scorrere la pagina di lato a 320 px | Movimento tagliato ai bordi | Claude, in verifica | Reflow su schermi stretti |
| 7/12 | Il quiz scriveva «1 domande» | Singolare corretto | Claude, in verifica | Errore di italiano |
| 7/12 | Il quiz prometteva «Domani una nuova sfida» con domande fisse | Domande a rotazione | Gruppo | La promessa non era vera |
| 7/12 | La prima versione dell'anteprima UI usciva quasi sempre nera | Soglia per le palette scure ristretta | Claude, guardando le schermate | Le tre proposte sembravano uguali |
| 7/12 | Controllando le foto ha lasciato passare marchi leggibili (POLAROID, Edison, Odeon) nelle direzioni di «nostalgia» | Non corretto: il gruppo per ora tiene le foto | Claude, in verifica | Da completare |
| 7/12 | Nella ricerca c'era una recensione che al ricontrollo non si apriva (errore di certificato) | Fonte tolta | Claude, nel ricontrollo | Non verificabile |

