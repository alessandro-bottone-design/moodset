# Archivio

Qui sta ciò che non serve a far girare l'app ma fa parte della storia del progetto. Niente di questa cartella arriva su Vercel (`.vercelignore`).

| Cartella | Cosa c'è | A cosa serve |
|---|---|---|
| `v1/` | `moodset.html`, la prima versione: un unico file da 88 MB con 1984 foto dentro | Il tool com'era prima di React (tag git `v1-file-singolo`). Lo legge `strumenti/catalogo/script/esporta.py` |
| `foto-catalogo/` | `originali/`, `anteprime/`, `candidati/`: le foto cercate su Wikimedia Commons, comprese le scartate | Rifare o cambiare il catalogo (vedi [sviluppo](../docs/sviluppo.md)) |
| `grafica/riferimenti-stile/` | Manifesti costruttivisti e font di terzi (Rodchenko, ST Kosmolet) | Ispirazione dello stile. Elenco in [riferimenti-stile.md](documenti-esame/riferimenti-stile.md) |
| `grafica/prove-v3/` | Le quattro proposte per lo stile della v3 e le schermate della v2 | La scelta dello stile attuale: si aprono da `index.html` |
| `documenti-esame/` | Demo, prompt log, test utenti, ricerca UX, registri, verifiche, audit, presentazione in PDF | Consegna d'esame |

I documenti in `documenti-esame/` sono copie fedeli del loro momento: non si aggiornano, e percorsi e link che citano possono non esistere più. La documentazione valida è in [`docs/`](../docs/).

## Avviso sui diritti

- `grafica/riferimenti-stile/`: immagini e font di terzi raccolti solo come riferimento. **I diritti non sono verificati e con questo repository non si concede nessuna licenza d'uso.** Non riusateli, e non ripubblicateli, senza controllare. Il font ST Kosmolet ha una licenza propria (`st_kosmolet/readme.txt`); per Rodchenko non c'è un file di licenza.
- `foto-catalogo/`: scaricate da Wikimedia Commons come CC0 o pubblico dominio, ma comprendono candidati scartati e non controllati a vista. Volti e marchi non sono stati verificati su tutte. Le foto usate dall'app hanno i crediti in [crediti-foto.md](../docs/crediti-foto.md).
