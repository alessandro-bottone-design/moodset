# Moodset: deploy

**La v3 non è pubblicata.** Online c'è ancora la v2.

**Ultima pubblicazione:** 11 dicembre 2026, v2, ramo `main`, commit `905d325`. Controllato allora: `/`, `/moodboard` e una foto rispondono 200. Prova in finestra anonima: mai registrata.

| Cosa | Indirizzo |
|---|---|
| App | https://moodset-prototipo.vercel.app |
| Repository | https://github.com/alessandro-bottone-design/moodset |
| Vecchio indirizzo | https://moodset-kappa.vercel.app, stesso progetto |

**L'invio del link al docente spetta a voi.**

## Come è collegato

Il progetto Vercel `moodset` è collegato al repository GitHub.

| Impostazione | Valore |
|---|---|
| Root Directory | la radice del repository |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node | 24 (da verificare nel pannello) |

Vercel pubblica da sé le funzioni di `api/`. `vercel.json` rimanda a `index.html` ogni indirizzo che non comincia con `foto/`, `assets/` o `api/`. `.vercelignore` esclude `archivio/`, `docs/`, `strumenti/` e `.claude/`.

## Chiavi da impostare

In **Project Settings, Environment Variables**, per Production e Preview:

| Variabile | Dove si prende |
|---|---|
| `GEMINI_API_KEY` | https://aistudio.google.com/apikey |
| `UNSPLASH_ACCESS_KEY` | https://unsplash.com/developers, «New Application» |
| `GEMINI_MODEL` | Facoltativa |

Le chiavi restano sul server: mai nel codice o nel repository. Dopo averle aggiunte serve una nuova pubblicazione. Senza, l'app risponde con il catalogo.

## Cache e limiti

- **Unsplash: 50 richieste l'ora** con un'applicazione in prova (modalità demo). Una parola nuova ne usa da 3 a 6 (una ricerca per direzione, due se la prima trova poche foto) e ogni PNG con foto Unsplash ne aggiunge una per foto non ancora segnalata, fino a 5. In un'ora bastano per poche persone.
- **Cache della `GET`:** la stessa parola, entro 24 ore, non richiama Gemini né Unsplash (più 24 ore di copia vecchia mentre si rinnova). Il comportamento sulla rete di Vercel **non è stato provato**, perché niente è stato pubblicato. «Altre 3» e «Affina» non si conservano.
- Finito il limite l'app passa al catalogo.
- Le funzioni non limitano le richieste per utente: chiunque conosca l'indirizzo può consumare la quota.
- Prima della demo aprite l'indirizzo e cercate le parole che userete, così entrano in cache.

## Cosa resta da fare

1. Commit della v3 sul ramo `v3`, con `api/`, `tests/` e `.env.example`. `.env.local` resta fuori.
2. Impostare le chiavi su Vercel.
3. Push di `v3` e controllo dell'anteprima con la lista qui sotto.
4. Merge su `main`, che ripubblica la produzione.
5. Verificare i termini d'uso di Gemini e Unsplash (e se chiedere a Unsplash la modalità produzione).
6. Compilare «Ultima pubblicazione».

## Controllare in una finestra anonima

- [ ] La pagina si apre senza accessi.
- [ ] «nostalgia» porta a 3 direzioni. Secondi di attesa: ______
- [ ] Le foto vengono da Unsplash, con i crediti sulla tavola: le chiavi funzionano.
- [ ] La stessa parola in un'altra finestra arriva subito (cache).
- [ ] «Crea moodboard», «Scarica PNG»: file 1920×1080, composizione Diagonale aperta.
- [ ] «Altre 3», «Affina», Blocca e Rimescola funzionano.
- [ ] «Salva e condividi»: il link si apre in un altro browser.
- [ ] Ricaricando, il lavoro si ritrova.
- [ ] Aprire `/direzione` senza lavoro rimanda a `/`, senza 404.
- [ ] `?essenziale` toglie le animazioni.
- [ ] Su un telefono compare l'invito; il link condiviso mostra la moodboard.

## Se qualcosa non va

| Problema | Cosa controllare |
|---|---|
| Arrivano solo foto del catalogo | Chiavi assenti, limite Unsplash finito o errore: guardate lo stato di `/api/moodboard` (503 chiavi, 429 limite, 502 servizio) e i log della funzione |
| La pagina resta vecchia | Cmd + Maiusc + R; su Vercel l'ultima pubblicazione deve essere «Ready» e venire da `main` |
| La build fallisce | Registro della build; provate `npm run build` e `npx tsc -p api` in locale |
| 404 aprendo una rotta | Rewrite di `vercel.json`, Root Directory, Framework |
| Le foto del catalogo non si caricano | `public/foto/` nel commit e non esclusa da `.vercelignore` |
| Il dominio punta altrove | Impostazioni, Domains. `moodset.vercel.app` è di un altro progetto |

## Limiti del repository

- GitHub avvisa sopra 50 MiB per file e blocca sopra 100 ([documentazione](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)): la v1 in `archivio/v1-file-singolo/` (84,2 MiB) supera l'avviso.
- Vercel, piano Hobby: limiti in [documentazione](https://vercel.com/docs/limits). Il traffico non è stato controllato.
- Il repository è pubblico e contiene `archivio/riferimenti-stile/` con **diritti non verificati**: valutate se tenerlo.
- Cancellare un file e fare push non lo toglie dalla cronologia.
