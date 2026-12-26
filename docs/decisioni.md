# Decisioni e problemi aperti

Le scelte che valgono oggi, con il loro motivo. La storia completa, con le alternative scartate, è nel [registro d'esame](../archivio/documenti-esame/registro-decisioni.md).

## Prodotto

| Scelta | Motivo |
|---|---|
| Tre direzioni, poi una sola tavola con 5 immagini e 5 colori | Arrivare a una scelta invece di allargare la ricerca |
| Tre schermate; gli stati non ne aggiungono altre | Vincolo della traccia |
| Interfaccia costruttivista, tavola e PNG neutri | L'impatto della tavola deve venire dalle foto |
| Le composizioni si aprono con i PNG; font, modifiche e download sono liberi | Invitare a sperimentare senza bloccare il lavoro |
| Sfida del giorno senza tempo, serie o penalità | Imparare a motivare le scelte senza pressione |
| Parola sconosciuta al catalogo: disegni, con un avviso | Non fingere di capirne il significato |
| Al telefono solo invito e moodboard condivisa | L'editor non sta in quello spazio |

## Codice

| Scelta | Motivo |
|---|---|
| Geometrie in un solo file (`src/data/composizioni.json`) | Schermo e PNG non possono divergere |
| Il PNG nasce dalla tavola del momento del clic | Un download lento non deve mescolare due moodboard |
| Chiavi solo nelle funzioni `api/` | Nel browser sarebbero pubbliche |
| Prima ricerca in `GET`, conservata 24 ore | Unsplash concede 50 richieste l'ora in modalità demo |
| Il catalogo resta come riserva | L'app funziona senza chiavi e a quota finita |
| Salvataggio nel browser, senza account | Ricaricare non deve cancellare il lavoro |
| Il telefono si riconosce da tocco e schermo piccolo, non dalla larghezza | Chi ingrandisce al 400% al computer deve poter usare l'editor |
| Regole di stile controllate da uno script | Verificarle senza affidarsi all'occhio |
| Niente GSAP, Lenis, Three.js | Motion basta per i movimenti che ci sono |

## Pubblicazione

| Scelta | Motivo |
|---|---|
| Gemini con la quota gratuita | Scelta del 26 dicembre 2026, con un rischio noto: vedi [deploy](deploy.md#rischi-accettati) |
| Limite di ricerche per visitatore | Una persona sola non deve consumare la quota di tutti |
| Archivio e cronologia restano nel repository | Conservare il percorso del progetto |

## Problemi aperti

| Gravità | Problema |
|---|---|
| Alta | In alcune foto del catalogo si leggono marchi («nostalgia»: Polaroid, Odeon, Edison). Le altre non sono state ricontrollate |
| Media | Mai provata con un lettore di schermo né su un telefono vero |
| Media | A 320 px i pezzi piccoli della tavola sono sotto 44 px. «Pezzo precedente» e «Pezzo successivo» fanno la stessa cosa (WCAG 2.5.8) |
| Media | I diritti di `archivio/grafica/riferimenti-stile/` non sono verificati, e il repository è pubblico |
| Bassa | Con due schede aperte, le composizioni sbloccate in una compaiono nell'altra solo dopo una ricarica |
| Bassa | Dentro la tavola ridotta a schermo crediti e nomi dei colori scendono sotto 16 px. Si ripetono nel pannello |
| Bassa | Le foto del catalogo sono 760×570: nei riquadri grandi del PNG si vede la compressione |
| Bassa | Il testo alternativo delle foto Unsplash è in inglese, marcato come tale |
| Bassa | `esporta.py` non costruisce l'indice per foto nuove: vedi [sviluppo](sviluppo.md#rifare-il-catalogo) |

Conformità WCAG 2.2 AA: **non dichiarata**. Il codice non ha ancora una licenza.
