# MOODSET: pubblicazione

Pubblicato il 7 dicembre 2026, su richiesta del gruppo.

| Cosa | Indirizzo | Visibilità |
|---|---|---|
| **App** | https://moodset-prototipo.vercel.app | Pubblica |
| Repository | https://github.com/alessandro-bottone-design/moodset | Pubblico |

**Nome del link:** il 10 dicembre 2026 il gruppo ha chiesto `moodset.vercel.app`, ma era già assegnato a un altro progetto Vercel. Si è scelto `moodset-prototipo.vercel.app`. Il vecchio indirizzo `moodset-kappa.vercel.app` è rimasto attivo sullo stesso progetto: se non vi serve più, si toglie dalle impostazioni del progetto su Vercel (Domains). Usate solo il nuovo nei documenti e nei messaggi.

**L'invio al docente spetta a voi.**

## Cosa è online

- **Repository:** tutta la cartella del progetto. Esclusi solo i file di sistema (`.DS_Store`, `__pycache__`).
- **Sito:** solo il contenuto di `github-pages/` (`index.html`, README, crediti). Il file `.vercelignore` tiene fuori documenti, riferimenti e materiale di lavoro.
- Nel repository ci sono immagini e font di `stile-visivo/` con **diritti non verificati**, e le foto di lavoro, comprese quelle scartate.

## Aggiornare il sito dopo una modifica

Vercel è collegato al repository: ogni invio sul ramo `main` ripubblica il sito. Dalla cartella del progetto:

```bash
python3 -I lavoro/foto/script/pubblica.py
```

```bash
git add -A
```

```bash
git commit -m "Descrizione della modifica"
```

```bash
git push
```

## Verificare il link in una finestra anonima

Aprite una finestra anonima (in Chrome **Cmd + Maiusc + N**), senza accessi, e incollate il link dell'app.

- [ ] La pagina si apre e non chiede accessi.
- [ ] Con «nostalgia» compaiono 3 direzioni con le foto. Annotate quanti secondi passano: ______
- [ ] «Crea moodboard» e «Scarica PNG» funzionano.
- [ ] Il quiz si apre e si chiude.
- [ ] Stessa prova da un altro computer, e da un telefono con un'altra rete.

## Se qualcosa non va

| Problema | Cosa controllare |
|---|---|
| La pagina resta vecchia | Ricaricate con **Cmd + Maiusc + R**; su Vercel controllate che l'ultima pubblicazione sia «Ready» |
| La pubblicazione fallisce | Nel progetto su Vercel aprite il registro dell'ultima pubblicazione. La *Root Directory* deve essere `github-pages` |
| Togliere qualcosa dal repository | Cancellarlo e inviare di nuovo **non basta**: resta nella cronologia |

## Limiti controllati
- GitHub: avviso sopra 50 MiB per file, blocco sopra 100 MiB ([documentazione](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)). Il file dell'app pesa 84,2 MiB.
- Vercel, piano Hobby: 100 MB per i file sorgente caricati dalla riga di comando ([documentazione](https://vercel.com/docs/limits)). I limiti di traffico mensile non sono stati controllati.
