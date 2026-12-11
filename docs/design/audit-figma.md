# MOODSET: audit del file Figma

File: https://www.figma.com/design/AEKp47a4dDin8mtlHSiexH · Data: 7 dicembre 2026
Pagine controllate: `design-system`, `prototipo`, `prove`.

## In breve

**Funziona bene**
- Nella pagina `design-system` tutti i colori di riempimento e bordo sono collegati a variabili.
- Tutti i testi usano uno stile di testo (18 stili).
- Due livelli di token: 3 primitivi e token semantici che li richiamano.
- Pulsanti, campo, barra di avanzamento, cornici e badge hanno varianti.
- Il linguaggio costruttivista è coerente: rosso, nero, carta, forme geometriche.

**Da sistemare**
- Contrasti e stati affidati al colore (corretti il 7 dicembre, vedi sotto).
- Schermate 2 e 3 con testi segnaposto e senza stati.
- Nessun token per spaziature, bordi e raggi.
- Nomi con errori e livelli senza nome.

Gravità: **A** blocca l'accessibilità o il flusso, **M** crea errori nello sviluppo, **B** pulizia.

## 1. Accessibilità (WCAG 2.2 AA)

| # | Problema | Criterio | Grav. | Correzione | Figma | Codice |
|---|---|---|---|---|---|---|
| A1 | Rosso #C8261B su crema: 4,23:1 (errore, pulsanti medi e piccoli, stato premuto) | 1.4.3 | A | Rosso #BE2419: 4,59:1 | Fatto | Fatto |
| A2 | Segnaposto nero al 40%: 2,42:1 | 1.4.3 | A | Opacità 70%: 5,76:1 | Fatto | Fatto |
| A3 | Campo senza etichetta visibile | 3.3.2 | A | Etichetta "Parola o emozione" | Fatto | Fatto |
| A4 | Errore del campo mostrato solo con il colore | 1.4.1, 3.3.1 | A | Messaggio con "!" e testo; proprietà `mostra-errore` | Fatto | Fatto |
| A5 | Pulsanti senza stato di focus | 2.4.7 | A | Variante `state=focus` per le 3 misure; token `button-text-focus-stroke-primary-color` | Fatto | Fatto |
| A6 | Barra di avanzamento: passo attuale indicato solo dal colore | 1.4.1 | A | Nome sotto ogni punto e "· sei qui" | Fatto | Fatto |
| A7 | Badge delle 4 moodboard: avanzamento solo a colori | 1.4.1 | A | Testo "N di 4 moodboard" | Fatto | Fatto |
| A8 | Cornice scelta distinta solo dal bordo rosso | 1.4.1 | A | Etichetta "✓ Scelta" | Fatto | Fatto |
| A9 | Pulsante disattivato: testo circa 1,3:1 | esente | B | Accompagnarlo sempre con una spiegazione | Da fare | Non usato |
| A10 | Pulsante piccolo in Oswald Regular 12 px | leggibilità | M | Usare almeno 16 px | Da fare | Fatto |
| A11 | Rosso e nero tra loro: 2,94:1 | 1.4.1, 1.4.11 | M | Non distinguere due stati solo tra rosso e nero | Regola | Fatto |
| A12 | Nessuna variante per schermi stretti | 1.4.10 | A | Disegnare almeno la versione a 390 px | Da fare | Fatto |

Il passaggio da 3,19:1 a 2,94:1 tra rosso e nero è l'effetto collaterale del rosso più scuro. Per questo A6 e A7 aggiungono sempre un testo.

## 2. Schermate (pagina `prototipo`)

| # | Schermata | Problema | Grav. | Cosa fare |
|---|---|---|---|---|
| S1 | 1 | Titolo "GENERATORE MOODBOARD": il tool si chiama MOODSET | M | Aggiornare il titolo |
| S2 | 1 | Il testo invita a "scegliere un esempio" ma gli esempi non ci sono | A | Aggiungere i 4 esempi |
| S3 | 2, 3 | Testi segnaposto: TITLE, BODY, BUTTON, LABEL | A | Usare i testi di `design-system.md` |
| S4 | 2 | Cornici vuote, senza nome, spiegazione e colori | A | Disegnare il contenuto della direzione |
| S5 | 2 | Tre pulsanti uguali: nessuna azione principale | M | Un solo pulsante pieno, gli altri con bordo |
| S6 | 3 | Moodboard vuota: manca la disposizione di 5 colori e 5 immagini | A | Disegnare la composizione 16:9 |
| S7 | 3 | La Sfida del giorno non è disegnata | A | Aggiungerla nel badge |
| S8 | tutte | Nessuno stato vuoto, errore, successo, sblocco | A | Aggiungere i frame di stato |
| S9 | tutte | Nessun collegamento di prototipo né punto di partenza | M | Collegare le 3 schermate |
| S10 | tutte | Formati diversi: 1920×900, 1866×1080, 1920×1080 | M | Un solo formato 1920×1080 |
| S11 | 2 | La barra segnava il passo 1 nella seconda schermata | M | **Corretto:** ora segna il passo 2 |
| S12 | 3 | Contenitore chiamato "Frame 1" | B | Rinominare |
| S13 | 3 | Impaginazione diversa dalle schermate 1 e 2 (niente pattern) | B | Decidere se è voluto |

## 3. Token e stili

| # | Problema | Grav. | Cosa fare |
|---|---|---|---|
| T1 | Solo variabili colore; niente spaziature, bordi, raggi | M | Creare le variabili numeriche |
| T2 | `primitive-colors/bianco` è in realtà crema #E8DFCB | M | Rinominare in `carta` |
| T3 | Variabili con ambito `ALL_SCOPES` e senza nome CSS (tranne il nuovo token di focus) | M | Limitare gli ambiti e aggiungere la sintassi web |
| T4 | Interlinea sempre AUTO | M | Fissare i valori |
| T5 | `oswald-bold/caption-xs` è in realtà Oswald Regular | M | Correggere peso o nome |
| T6 | Errori: `dispplay-xl` (2 stili), `body-default-archivo-regulat` | B | Rinominare |
| T7 | Token `navbar-title-text/*` ma non c'è una navbar | B | Rinominare o rimuovere |
| T8 | Bordi di 2, 4, 7, 8, 10, 13 e 15 px | M | Ridurre a 2, 4, 8 |
| T9 | Spaziature irregolari: 10, 20, 33, 34, 35, 39, 40, 49, 54, 60, 75 | M | Scala a base 10 |

## 4. Componenti e nomi

| # | Problema | Grav. | Cosa fare |
|---|---|---|---|
| C1 | Errori: `visual-icon-patterm`, `scrren`, `gamificaton-badge-*` | B | Rinominare |
| C2 | Livelli con nome di default: 63 Ellipse, 22 Rectangle, 19 Line, 2 Frame | B | Rinominare |
| C3 | Nessun componente ha una descrizione | B | Aggiungere quando usarlo |
| C4 | Campo: lo stato `active` è in realtà quello a riposo | B | Rinominare in `default` |
| C5 | Campo: stati `value` e `focus` con padding anomalo (15/163) e un rettangolo come cursore | B | Pulire |
| C6 | `choice-moodboard-frame-on/off` duplicano le varianti del set | B | Tenere solo il set |
| C7 | Punti del badge ovali (42×46 nelle istanze) | B | Bloccare le proporzioni |
| C8 | Un componente separato per ogni combinazione di contenuti (titolo, titolo+testo, ...) | B | Usare proprietà dei componenti |
| C9 | Il pattern della home dentro il componente aveva 1 riga di griglia invece di 5 | A | **Corretto** |

C9: il difetto non si vedeva finché la disposizione non veniva ricalcolata. È emerso aggiungendo l'etichetta del campo.

## 5. Pagina `prove`
- 12 frame di studi precedenti, con uno stile diverso dal design system attuale.
- Nomi duplicati: "1A", "2A" e "3B" compaiono due volte.
- Consiglio: rinominare la pagina `archivio` per non confonderla con il design attuale.
- Non ho controllato contrasti e token di questa pagina.

## Modifiche fatte al file Figma
Prima delle modifiche il gruppo ha confermato di aver salvato una versione nella cronologia.

| Cosa | Prima | Dopo |
|---|---|---|
| `primitive-colors/rosso` | #C8261B | #BE2419 |
| `inputfield/on-inputfield-active-primary-color` | nero 40% | nero 70% |
| Token di focus | assente | `button-text/button-text-focus-stroke-primary-color` → nero |
| `button-text` | 12 varianti | 15 varianti (`state=focus`) |
| `choice-moodboard-frame-on` | solo bordo | livello `label-scelta` |
| `progress-bar` | alta 40 | alta 76, con 3 nomi dei passi |
| `gamificaton-badge-progress-bar` | alto 46 | alto 78, con livello `conteggio` |
| `home-title-body-text-inputfield` | senza etichetta | `input-label`, `input-error-message` (nascosto) |
| Barra nella schermata 2 | passo 1 | passo 2 |
| Pattern dentro il componente home | 1 riga | 5 righe |

Ho allargato alcuni set e sezioni per far stare i nuovi elementi.

**Da controllare a occhio in Figma:** il pattern della schermata 1. L'ho verificato con gli screenshot, non nell'app desktop.
