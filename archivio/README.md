# Archivio

Qui sta ciò che non serve per far girare l'app ma che fa parte della storia del progetto. Niente di questa cartella viene caricato su Vercel (`.vercelignore`).

| Cartella | Cosa c'è | Perché è qui |
|---|---|---|
| `v1-file-singolo/` | `moodset.html`, la versione 1: un unico file da 88 MB con CSS, JavaScript e 1984 foto in base64 | Il tool com'era prima della migrazione a React. Esiste anche il tag git `v1-file-singolo`. `strumenti/catalogo/script/esporta.py` lo legge per ricavare l'indice del catalogo |
| `foto-lavoro/` | `originali/`, `anteprime/` e `candidati/` delle foto cercate su Wikimedia Commons, comprese quelle scartate | Servono per rifare o cambiare il catalogo (vedi [sviluppo](../docs/sviluppo.md)) |
| `riferimenti-stile/` | Manifesti e immagini del Costruttivismo russo, font di terzi (Rodchenko, ST Kosmolet), `nomi-originali.txt` | Ispirazione della carta stile della v1. Vedi [riferimenti-stile.md](../docs/design/riferimenti-stile.md) |

## Avviso sui diritti

- `riferimenti-stile/`: immagini e font di terzi raccolti solo come riferimento. **I diritti non sono verificati e con questo repository non si concede nessuna licenza d'uso.** Non riusateli, e non ripubblicateli, senza controllare. Il font ST Kosmolet ha una licenza propria (`st_kosmolet/readme.txt`); per Rodchenko non c'è un file di licenza.
- `foto-lavoro/`: scaricate da Wikimedia Commons come CC0 o pubblico dominio, ma comprendono anche candidati scartati e non controllati a vista. Volti e marchi non sono stati verificati su tutte. Le foto usate dall'app hanno i crediti in [crediti-foto.md](../docs/design/crediti-foto.md).
