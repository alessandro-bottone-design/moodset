# Deploy

| Cosa | Indirizzo |
|---|---|
| App | https://moodset-prototipo.vercel.app |
| Repository | https://github.com/alessandro-bottone-design/moodset |
| Vecchio indirizzo, stesso progetto | https://moodset-kappa.vercel.app |

Il progetto Vercel `moodset` è collegato al repository: **un push su `main` pubblica in produzione**, un push su un altro ramo crea un'anteprima.

## Pubblicazioni

| Versione | Data | Tag |
|---|---|---|
| **v3** | 26 dicembre 2026 | `v3.0.0` |
| v2 | 11 dicembre 2026 | `v2` |
| v1, file unico | 7 dicembre 2026 | `v1-file-singolo` |

Controllato sull'anteprima della v3, con l'AI vera: ricerca (4,3 s), stessa parola dalla cache (0,3 s), «Altre 3», «Affina», PNG 1920×1080, link aperto in WebKit e su un telefono emulato, ricarica, limite per visitatore con passaggio al catalogo. Nessun errore nella console.

## Impostazioni

Framework Vite, build `npm run build`, uscita `dist`, Node 24. Le funzioni di `api/` si pubblicano da sole.

- `vercel.json` rimanda a `index.html` ogni indirizzo che non comincia con `foto/`, `assets/` o `api/`. Aggiunge le intestazioni di sicurezza e la cache lunga per `assets/` e `foto/`.
- `.vercelignore` esclude archivio, documenti, strumenti, test e `.claude/`.

## Chiavi

In **Project Settings, Environment Variables**, per Production e Preview:

| Variabile | Dove si prende |
|---|---|
| `GEMINI_API_KEY` | https://aistudio.google.com/apikey |
| `UNSPLASH_ACCESS_KEY` | https://unsplash.com/developers, «New Application» |
| `GEMINI_MODEL` | Facoltativa: cambia il modello |

Le chiavi restano sul server, mai nel codice. In locale stanno in `.env.local`, ignorato da git. Se le cambi su Vercel serve una nuova pubblicazione.

## Limiti

- **Unsplash: 50 richieste l'ora in tutto**, in modalità demo. Una parola nuova ne usa da 3 a 6 e ogni PNG fino a 5. Bastano per poche persone alla volta.
- **Cache:** la stessa parola, entro 24 ore, non richiama Gemini né Unsplash. «Altre 3» e «Affina» non si conservano.
- **Per visitatore:** una regola del firewall di Vercel ferma `/api/moodboard` dopo 10 richieste in 10 minuti dallo stesso indirizzo IP. Chi è sulla stessa rete, per esempio in aula, condivide il limite.

Oltre ogni limite l'app passa al catalogo. Prima di una demo cerca le parole che userai, così entrano in cache.

Per vedere o cambiare la regola: `vercel firewall rules list`, oppure Firewall nel pannello del progetto.

## Rischi accettati

I [termini di Gemini](https://ai.google.dev/gemini-api/terms) chiedono il servizio a pagamento per le app offerte a utenti dello Spazio economico europeo, e vietano le app rivolte a minori di 18 anni. Moodset usa la quota gratuita: Google può sospendere la chiave, e in quel caso resta il catalogo. Con la quota gratuita Google può usare le parole inviate per migliorare i propri prodotti.

Per mettersi in regola basta attivare la fatturazione sul progetto Google della chiave. Il codice non cambia.

Per superare le 50 richieste l'ora si chiede a Unsplash la modalità Production (1000 l'ora) dal pannello dell'applicazione.

## Pubblicare una versione nuova

1. `npm run build && npx tsc -p api && npm run lint && npm run check:slop && npm test`
2. Push su un ramo e controllo dell'anteprima con la lista qui sotto. Le anteprime si aprono solo con l'account Vercel del progetto.
3. Merge su `main` e stesso controllo in produzione.

- [ ] «nostalgia» porta a 3 direzioni con foto Unsplash e crediti.
- [ ] La stessa parola in un'altra finestra arriva subito.
- [ ] «Altre 3», «Affina», Blocca e Rimescola funzionano.
- [ ] Il PNG è 1920×1080 e apre la composizione successiva.
- [ ] Il link condiviso si apre in un altro browser e su un telefono.
- [ ] Ricaricando, il lavoro si ritrova.
- [ ] `/direzione` senza lavoro rimanda alla home, senza 404.
- [ ] Nessun errore nella console.

## Tornare indietro

`vercel rollback` riporta in produzione la pubblicazione precedente. Il codice della v2 è nel tag `v2`.

## Se qualcosa non va

| Problema | Cosa controllare |
|---|---|
| Arrivano solo foto del catalogo | Stato di `/api/moodboard`: 503 chiavi assenti, 429 limite raggiunto, 502 servizio non disponibile. Poi i log della funzione |
| La build fallisce | Il registro su Vercel; in locale `npm run build` e `npx tsc -p api` |
| 404 aprendo una rotta | Il rewrite in `vercel.json` |
| La pagina resta vecchia | L'ultima pubblicazione deve essere «Ready» e venire da `main` |
| Il dominio punta altrove | Settings, Domains. `moodset.vercel.app` è di un altro progetto |
