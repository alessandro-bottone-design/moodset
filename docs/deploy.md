# Moodset: deploy

Come l'app va online e come si controlla. Il vecchio documento `pubblicazione.md` ora rimanda qui: la parte sulla v1 è nella [cronologia git](https://github.com/alessandro-bottone-design/moodset) e nel [registro delle decisioni](consegna/registro-decisioni.md).

**Ultima pubblicazione:** 11 dicembre 2026, ramo `main` (merge di `v2-react`), commit `905d325`, https://moodset-prototipo.vercel.app. Controllato dopo la pubblicazione: `/`, `/moodboard` (rewrite SPA) e una foto rispondono 200. Prova in finestra anonima: da fare.

| Cosa | Indirizzo |
|---|---|
| App | https://moodset-prototipo.vercel.app |
| Repository | https://github.com/alessandro-bottone-design/moodset |
| Vecchio indirizzo | https://moodset-kappa.vercel.app, ancora attivo sullo stesso progetto |

**L'invio del link al docente spetta a voi.**

## Come è collegato

Il progetto Vercel `moodset` è collegato al repository GitHub. Impostazioni da avere nel pannello Vercel:

| Impostazione | Valore |
|---|---|
| Root Directory | la radice del repository (non più `github-pages`, che non esiste) |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node | 24 (da verificare nel pannello) |

`vercel.json` dichiara il framework e un rewrite per le rotte dell'app: ogni indirizzo che non comincia con `foto/` o `assets/` serve `index.html`. Senza, aprire direttamente `/direzione` darebbe 404. `.vercelignore` esclude `archivio/`, `docs/`, `strumenti/` e `.claude/` dal caricamento: sul sito arrivano solo il codice e `public/`.

## Rami

- Ogni push sul ramo `v2-react` crea un'**anteprima** su un indirizzo temporaneo di Vercel. Si controlla lì.
- Il merge su `main` ripubblica la **produzione** su `moodset-prototipo.vercel.app`. Prima del merge si controlla l'anteprima con la checklist qui sotto.

```bash
git push origin v2-react
```

Quando l'anteprima va bene: merge di `v2-react` in `main` (da GitHub con una pull request, o in locale) e `git push origin main`.

## Controllare in una finestra anonima

Aprite una finestra anonima (in Chrome **Cmd + Maiusc + N**), senza accessi, e incollate l'indirizzo (anteprima o produzione).

- [ ] La pagina si apre e non chiede accessi.
- [ ] «nostalgia» porta a 3 direzioni con le foto. Annotate quanti secondi passano: ______
- [ ] «Crea moodboard», poi «Scarica PNG»: il file si scarica ed è 1920×1080.
- [ ] «Altre 3» cambia le direzioni; Approva e Cambia funzionano.
- [ ] Una parola fuori catalogo (per esempio «zorbo») mostra le illustrazioni e l'avviso.
- [ ] La Sfida del giorno si apre e si chiude.
- [ ] Aprire direttamente `/moodboard` rimanda alla prima schermata, e `/direzione` pure.
- [ ] Ricaricare una rotta (`/direzione` dopo il percorso) non dà 404.
- [ ] `?essenziale` toglie le animazioni e il pulsante dice che è attivo.
- [ ] Il vecchio indirizzo `moodset-kappa.vercel.app` mostra la stessa versione.
- [ ] Stessa prova da un altro computer e da un telefono con un'altra rete.

## Se qualcosa non va

| Problema | Cosa controllare |
|---|---|
| La pagina resta vecchia | Ricaricate con **Cmd + Maiusc + R**. Su Vercel controllate che l'ultima pubblicazione sia «Ready» e che sia quella di `main` |
| La build fallisce | Aprite il registro della build su Vercel. Spesso sono errori di tipi (`tsc -b`): provate `npm run build` in locale |
| 404 aprendo `/direzione` o `/moodboard` | Il rewrite in `vercel.json` non è arrivato, oppure Root Directory o Framework sono sbagliati |
| Le foto non si caricano | Controllate che `public/foto/` sia nel commit e che `.vercelignore` non la escluda. Le foto si chiedono a `/foto/<id>.webp` |
| Bianco totale con errore in console | Quasi sempre un file di `src/data` o `public/` mancante nel commit: confrontate con il build locale |
| Il dominio punta altrove | Impostazioni del progetto, Domains. `moodset.vercel.app` è assegnato a un altro progetto: per questo si è scelto `moodset-prototipo` |
| Togliere qualcosa dal repository | Cancellare e inviare di nuovo **non basta**: resta nella cronologia |
| Vecchio indirizzo da togliere | Impostazioni del progetto, Domains. Finché c'è, ricordate che esiste; nei documenti usate solo il nuovo |

## Limiti

- GitHub avvisa sopra 50 MiB per file e blocca sopra 100 MiB ([documentazione](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)). Con la v2 nessun file è più vicino al limite: la v1 da 88 MB sta in `archivio/v1-file-singolo/` (84,2 MiB, sopra la soglia di avviso).
- Vercel, piano Hobby: limiti di file e traffico in [documentazione](https://vercel.com/docs/limits). Il traffico mensile non è stato controllato.
- Il repository contiene `archivio/riferimenti-stile/` con **diritti non verificati**, e le foto di lavoro, comprese quelle scartate. Il repository è pubblico: valutate se tenerle così.
