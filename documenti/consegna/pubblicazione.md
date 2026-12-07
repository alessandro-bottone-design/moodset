# MOODSET: pubblicare il link con GitHub Pages

**Stato:** la cartella `github-pages/` è pronta sul computer. Nessun repository creato, nulla pubblicato, nulla inviato.

## Cosa c'è nella cartella

| File | Peso | A cosa serve |
|---|---|---|
| `index.html` | 88,3 MB (84,2 MiB) | Il tool, identico a `moodset.html` |
| `CREDITI.md` | 333 kB | Autore e licenza di ogni foto |
| `README.md` | 1 kB | Descrizione breve |
| `.nojekyll` | vuoto | Dice a GitHub di pubblicare i file così come sono |

Restano fuori `lavoro/`, `stile-visivo/` e i documenti interni. Nei crediti compaiono i nomi pubblici degli autori delle foto.

## Prima di pubblicare
- [ ] Decidete sulle foto con marchi visibili ([verifica finale](verifica-finale.md)): una volta online sono pubbliche.
- [ ] Il repository e il link saranno **pubblici**: con GitHub Free serve così.
- [ ] Il nome utente GitHub compare nell'indirizzo. Nei commit compaiono nome ed email impostati in GitHub Desktop: controllateli prima. GitHub permette di usare un indirizzo «noreply» (impostazioni dell'account, sezione Emails).
- [ ] Se avete modificato il tool, aggiornate la cartella dalla cartella del progetto:

```bash
python3 -I lavoro/foto/script/pubblica.py
```

## Pubblicare con GitHub Desktop

Non usate il trascinamento nel sito di GitHub: dal browser il limite è 25 MiB per file.

1. Installate GitHub Desktop e accedete con il vostro account.
2. **File → Create a New Repository on your Hard Drive…** In *Name* scrivete per esempio `moodset`; in *Local path* scegliete una cartella **fuori** da questo progetto. Poi **Create repository**.
3. Nel Finder, aprite `github-pages/` e premete **Cmd + Maiusc + punto** per vedere `.nojekyll`.
4. Copiate i **quattro file** (non la cartella) nella cartella del nuovo repository: `index.html` deve stare al primo livello.
5. In GitHub Desktop, nella vista *Changes*, scrivete un titolo in *Summary* e premete **Commit to main**.
6. **Publish repository**: togliete la spunta a *Keep this code private*, poi **Publish Repository**. L'invio di 88 MB può richiedere tempo; sopra i 50 MiB Git avvisa, il blocco scatta sopra i 100 MiB.
7. Sul sito, nel repository: **Settings → Pages** (gruppo *Code, planning, and automation*).
8. In *Build and deployment*, *Source*: **Deploy from a branch**. Scegliete il ramo `main`, cartella `/ (root)`, poi **Save**.
9. Aspettate fino a 10 minuti. L'indirizzo ha la forma `https://UTENTE.github.io/moodset/`.

## Verificare il link in una finestra anonima

Aprite una finestra anonima (in Chrome **Cmd + Maiusc + N**), senza aver fatto l'accesso a GitHub, e incollate il link.

- [ ] La pagina si apre e non chiede accessi.
- [ ] Con «nostalgia» compaiono 3 direzioni con le foto. Annotate quanti secondi passano: ______
- [ ] «Crea moodboard» e «Scarica PNG» funzionano.
- [ ] Il quiz si apre e si chiude.
- [ ] Stessa prova da un altro computer, e da un telefono con un'altra rete.
- [ ] La pagina del repository mostra solo i quattro file.

Solo dopo, copiate il link nella consegna e in [stato-progetto.md](../progetto/stato-progetto.md). **L'invio al docente spetta a voi.**

## Se qualcosa non va

| Problema | Cosa controllare |
|---|---|
| Errore 404 | Aspettate 10 minuti; controllate che `index.html` sia al primo livello e che in Pages siano scelti `main` e `/ (root)` |
| La pagina resta vecchia | Ricaricate con **Cmd + Maiusc + R** |
| Avete cambiato il tool | Rilanciate `pubblica.py`, ricopiate i file nel repository, *Commit*, poi *Push origin* |

## Limiti di GitHub controllati il 7 dicembre 2026
- File nel repository: avviso sopra 50 MiB, blocco sopra 100 MiB; dal browser al massimo 25 MiB ([documentazione](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)).
- Sito Pages: al massimo 1 GB; banda consigliata 100 GB al mese, cioè circa 1000 aperture se la pagina viaggia a dimensione piena ([documentazione](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).
- Origine di pubblicazione ([documentazione](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)).
- Primo repository con GitHub Desktop ([documentazione](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop)).
