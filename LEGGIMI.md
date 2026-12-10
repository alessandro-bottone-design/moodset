# MOODSET

Da una parola o un'emozione a una moodboard: 3 direzioni, 5 immagini, 5 colori, un PNG 1920×1080.

## Aprire il tool
Doppio clic su [moodset.html](moodset.html). È un file solo e pesante, perché contiene tutte le foto: dategli qualche secondo. Il tool è stato provato in un browser basato su Chrome. Senza rete funziona con i font di sistema.

**Versione essenziale:** stesso file, senza pattern né animazioni. Si attiva col pulsante «Versione essenziale» in alto a destra, oppure aprendo `moodset.html?essenziale` (online: `…vercel.app/?essenziale`). Non si salva nulla: ricaricando si torna alla versione completa.

## Cosa c'è in questa cartella

| Percorso | Contenuto |
|---|---|
| `moodset.html` | Il tool |
| `documenti/consegna/` | [Prompt log](documenti/consegna/prompt-log.md), [registro decisioni](documenti/consegna/registro-decisioni.md), [verifica finale](documenti/consegna/verifica-finale.md), [registro dei bug](documenti/consegna/registro-bug.md), [demo](documenti/consegna/demo.md), [test con un altro gruppo](documenti/consegna/test-utenti.md), [pubblicazione](documenti/consegna/pubblicazione.md) |
| `documenti/progetto/` | [Stato del progetto](documenti/progetto/stato-progetto.md), [flusso delle schermate](documenti/progetto/flusso-schermate.md), [ricerca UX](documenti/progetto/ricerca-ux.md) |
| `documenti/design/` | [Design system](documenti/design/design-system.md), [audit Figma](documenti/design/audit-figma.md), [riferimenti dello stile](documenti/design/riferimenti-stile.md), [crediti delle foto](documenti/design/crediti-foto.md) |
| `github-pages/` | Il sito pubblicato su Vercel: `index.html`, README e crediti |
| `stile-visivo/` | Immagini di riferimento e font. Le immagini sono solo ispirazione: i diritti non sono verificati. I nomi originali sono in `nomi-originali.txt` |
| `lavoro/foto/` | Materiale per rifare il catalogo. Non serve per aprire il tool |

## Rifare il catalogo
Da `lavoro/foto/`, con Python 3, `cwebp` e `ffmpeg`. Gli script si lanciano con `python3 -I script/nome.py`; per quelli che scaricano da internet serve davanti `SSL_CERT_FILE=/etc/ssl/cert.pem`:

1. `script/prepara.py 42` scarica e prepara le foto scelte (`scelte/`).
2. `script/incorpora.py` le inserisce in `moodset.html`.
3. `script/crediti.py` riscrive i crediti.
4. `script/pubblica.py` aggiorna la cartella `github-pages/`. **Rilanciatelo dopo ogni modifica del tool.**

Per modificare il codice del tool: `script/incorpora.py --vuoto`, modifica, poi di nuovo `script/incorpora.py`. Con le foto dentro il file è troppo grande per molti editor.

## Link per il docente
**https://moodset-prototipo.vercel.app** (Vercel). Repository: https://github.com/alessandro-bottone-design/moodset. Come aggiornarli: [pubblicazione.md](documenti/consegna/pubblicazione.md).

## Da fare a mano
- Test di 5 minuti con un altro gruppo e compilazione della griglia.
- Completare i «da completare» del registro decisioni.
- Provare la demo di 3 minuti.
- Rileggere le 9 domande nuove del quiz.
- Provare il link in finestra anonima e inviarlo.
- Controllare il tool con un lettore di schermo, un altro browser e un telefono.
