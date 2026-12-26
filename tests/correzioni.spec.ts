/** Un test per ogni difetto corretto dopo il debug della v3. */
import { readdirSync } from "node:fs"
import { test as base, type BrowserContext, type Page, type Route } from "@playwright/test"
import type { DirezioneAI, FotoUnsplash, RichiestaMoodboard } from "../src/lib/direzioni/tipi-api"
import {
  test, expect, API, cerca, CHIAVE_SESSIONE, creaBtn, creaMoodboard, finoAllaTavola, pezzo, scarica, scaricaBtn,
  scegliDirezione, scheda, sessione,
} from "./aiuti"

const h1 = (page: Page, name: string) => page.getByRole("heading", { level: 1, name })
const bottone = (page: Page, name: string) => page.getByRole("button", { name, exact: true })
const FILE = readdirSync("public/foto").filter((f) => f.endsWith(".webp")).sort().slice(0, 40)

const foto = (id: string): FotoUnsplash => ({
  id, url: `https://images.unsplash.com/${id}?w=1080`, urlPiccola: `https://images.unsplash.com/${id}?w=400`,
  alt: `Fotografia ${id}`, colore: "#7A6358", autore: `Autore ${id}`,
  linkAutore: `https://unsplash.com/@${id}`, linkFoto: `https://unsplash.com/photos/${id}`,
  downloadLocation: `https://api.unsplash.com/photos/${id}/download`,
})

const direzione = (id: string, nome: string): DirezioneAI => ({
  nome, desc: "Luce radente.", query: "warm interiors", font: "Archivo", perche: "Le foto hanno la stessa luce.",
  palette: ["#976848", "#C09266", "#F5E9DA", "#311C22", "#576854"].map((hex) => ({ hex, nome: "Terra" })),
  foto: [1, 2, 3, 4, 5].map((i) => foto(`${id}-${i}`)),
  riserva: [foto(`${id}-6`), foto(`${id}-7`)],
})

/** AI finta: tre direzioni, oppure una sola per «Affina». */
async function ai(page: Page, context: BrowserContext, affinata = direzione("affinata", "Sera quieta")) {
  await context.route("https://images.unsplash.com/**", (r) => r.fulfill({
    path: `public/foto/${FILE[r.request().url().length % FILE.length]}`, contentType: "image/webp",
    headers: { "Access-Control-Allow-Origin": "*" },
  }))
  await page.route(API, (r) => {
    const dati = r.request().method() === "GET" ? {} : r.request().postDataJSON() as RichiestaMoodboard
    const direzioni = "affina" in dati ? [affinata] : ["Uno", "Due", "Tre"].map((n, i) => direzione(`g${i}`, n))
    return r.fulfill({ json: { fonte: "ai", parola: "calma", direzioni } })
  })
}

async function affina(page: Page) {
  await page.getByLabel("Affina con una frase").fill("più calda")
  await bottone(page, "Affina").click()
  await expect(page.getByText("Moodboard affinata: Sera quieta.")).toBeVisible()
}

async function salvaLink(page: Page) {
  await scheda(page, "Esporta")
  await bottone(page, "Salva e condividi").click()
  return page.getByLabel("Link alla moodboard salvata").inputValue()
}

const immagini = (page: Page) =>
  page.getByRole("button", { name: /^Immagine \d:/ }).evaluateAll((p) =>
    p.map((e) => e.getAttribute("aria-label")!.replace(/^Immagine \d: /, "").replace(", bloccato", "")))

// il file della schermata bloccato produce per forza errori in console: si usa il test senza sorveglianza
for (const [schermata, titolo] of [["Direzione", "Scegli la direzione"], ["Moodboard", "La tua moodboard"]]) {
  base(`1. il codice di ${schermata} non arriva: messaggio, «Ricarica», lavoro salvo`, async ({ page }) => {
    await page.route(API, (r) => r.fulfill({ json: { errore: "chiavi-mancanti" } }))
    const file = new RegExp(`/assets/${schermata}-[\\w-]+\\.js$`)
    await page.route(file, (r) => r.abort())
    await page.goto("/")
    await page.getByLabel("Parola o emozione").fill("calma")
    await bottone(page, "Cerca").click()
    if (schermata === "Moodboard") {
      await scegliDirezione(page)
      await creaBtn(page).click()
    }
    await expect(page.getByText("Non riesco a caricare la pagina.")).toBeVisible()
    await page.unroute(file)
    await bottone(page, "Ricarica").click()
    await expect(h1(page, titolo)).toBeVisible()
  })
}

test("2. Indietro dopo una moodboard salvata o da link non sostituisce il lavoro", async ({ page }) => {
  await finoAllaTavola(page, "calma")
  const link = await salvaLink(page)
  await page.goto("/")
  await page.getByRole("link", { name: /^calma,/ }).click()
  await expect(h1(page, "La tua moodboard")).toBeVisible()
  await expect(page).toHaveURL(/\/moodboard$/)

  await page.goto(link + "&essenziale")
  await expect(h1(page, "La tua moodboard")).toBeVisible()
  await expect(page).toHaveURL(/\/moodboard\?essenziale=?$/)
  await page.reload()
  await expect(h1(page, "La tua moodboard")).toBeVisible()

  await bottone(page, "Nuova parola").click()
  await page.getByLabel("Parola o emozione").fill("mare")
  await bottone(page, "Cerca").click()
  await scegliDirezione(page, 1)
  await creaMoodboard(page)
  for (const nome of ["Scegli la direzione", "Moodset", "La tua moodboard"]) {
    await page.goBack()
    await expect(h1(page, nome)).toBeVisible()
  }
  await page.waitForTimeout(400)
  expect((await sessione(page)).tavola.parola).toBe("mare")
})

test("3. «Cambia direzione» e «Crea» senza cambiare scelta tengono la moodboard affinata", async ({ page, context }) => {
  await ai(page, context)
  await cerca(page, "calma")
  await scegliDirezione(page)
  await creaMoodboard(page)
  await affina(page)
  const prima = await immagini(page)
  await bottone(page, "Cambia direzione").click()
  await creaMoodboard(page)
  expect(await immagini(page)).toEqual(prima)
})

test("4. due schede: PNG contati e sfida finita restano", async ({ page, context }) => {
  await finoAllaTavola(page, "calma")
  await expect.poll(async () => (await sessione(page))?.tavola).toBeTruthy()
  const altra = await context.newPage()
  await altra.goto("/moodboard")
  await expect(h1(altra, "La tua moodboard")).toBeVisible()

  await scarica(page)
  await scheda(page, "Composizione")
  await bottone(page, "Inizia la sfida").click()
  for (let i = 0; i < 3; i++) {
    await page.getByRole("radio").first().click()
    await bottone(page, "Conferma").click()
    await bottone(page, "Avanti").click()
  }
  await expect.poll(async () => (await sessione(page)).quiz.fase).toBe("fine")

  await pezzo(altra, "Immagine", 2).click()
  await expect.poll(async () => (await sessione(altra)).sel.i).toBe(1)
  const salvata = await sessione(altra)
  expect(salvata.scaricate).toHaveLength(1)
  expect(salvata.quiz.fase).toBe("fine")
})

test("5. una foto che non risponde porta a «Riprova»", async ({ page, context }) => {
  await page.clock.install()
  await finoAllaTavola(page, "calma")
  const appese: Route[] = []
  await context.route("**/foto/*.webp", (r) => { appese.push(r) })
  await page.reload({ waitUntil: "domcontentloaded" })
  await scaricaBtn(page).click()
  await expect.poll(() => appese.length).toBeGreaterThan(0)
  await page.clock.fastForward(21_000)
  await expect(page.getByText("Non riesco a creare l'immagine.", { exact: false })).toBeVisible()
  await context.unroute("**/foto/*.webp")
  await Promise.all(appese.map((r) => r.continue().catch(() => {})))
  await Promise.all([page.waitForEvent("download"), bottone(page, "Riprova").click()])
})

for (const [nome, parola] of [["«İ» ripetuta", "İ".repeat(30)], ["emoji a cavallo", "İ".repeat(13) + "a".repeat(13) + "🌊"]]) {
  test(`6. parola che si allunga in minuscolo (${nome}): il lavoro resta`, async ({ page }) => {
    await finoAllaTavola(page, parola)
    await page.reload()
    await expect(h1(page, "La tua moodboard")).toBeVisible()
    const salvata: string = (await sessione(page)).tavola.parola
    expect(salvata.length).toBeLessThanOrEqual(40)
    expect(salvata).not.toMatch(/\p{Surrogate}/u)
  })
}

test("7. dopo «Altre 3» con AI e «Riprendi», Cambia cambia le foto del catalogo", async ({ page, context }) => {
  await finoAllaTavola(page, "calma")
  await ai(page, context)
  await bottone(page, "Cambia direzione").click()
  await bottone(page, "Altre 3").click()
  await expect(page.getByRole("radio", { name: "Uno" })).toBeVisible()
  await bottone(page, "Indietro").click()
  await page.getByRole("link", { name: /^Riprendi/ }).click()
  await expect(h1(page, "La tua moodboard")).toBeVisible()
  const prima = await immagini(page)
  await bottone(page, "Cambia").click()
  await expect.poll(async () => (await immagini(page))[0]).not.toBe(prima[0])
})

test("7. «Rimescola» senza alternative lo dice", async ({ page, context }) => {
  await ai(page, context)
  await cerca(page, "calma")
  await scegliDirezione(page)
  await creaMoodboard(page)
  // nel link la riserva non c'è: restano solo le cinque foto
  const link = await salvaLink(page)
  await page.evaluate(() => localStorage.clear())
  await page.goto(link)
  await scheda(page, "Pezzo")
  for (let i = 1; i <= 5; i++) {
    await pezzo(page, "Colore", i).click()
    await bottone(page, "Blocca").click()
  }
  await bottone(page, "Rimescola").click()
  await expect(page.getByText("Non ho alternative: la moodboard resta com'è.")).toBeVisible()
})

test("8. due scelte di colore dopo il cambio di pezzo sono due passi di annulla", async ({ page }) => {
  await finoAllaTavola(page, "calma")
  await pezzo(page, "Colore", 1).click()
  const scegli = async (v: string) => {
    const campo = page.getByLabel("Scegli il colore")
    // il selettore di sistema non si apre
    await campo.evaluate((e) => e.addEventListener("click", (x) => x.preventDefault(), { once: true }))
    await campo.click()
    await campo.fill(v)
  }
  await scegli("#110000")
  await bottone(page, "Pezzo successivo").click()
  await bottone(page, "Pezzo precedente").click()
  await scegli("#220000")
  await bottone(page, "Annulla").click()
  await expect(page.locator("#codice-colore")).toHaveValue("#110000")
})

test("9. «Affina» non mette due volte la foto bloccata", async ({ page, context }) => {
  const nuova = direzione("affinata", "Sera quieta")
  nuova.foto[1] = foto("g0-6")
  await ai(page, context, nuova)
  await cerca(page, "calma")
  await scegliDirezione(page)
  await creaMoodboard(page)
  await pezzo(page, "Immagine", 1).click()
  await bottone(page, "Cambia").click()
  await bottone(page, "Blocca").click()
  await affina(page)
  const dopo = await immagini(page)
  expect(dopo[0]).toBe("Fotografia g0-6")
  expect(new Set(dopo).size).toBe(5)
})

test("10. foto fuori catalogo nella ricerca salvata: si riparte dalla home", async ({ page }) => {
  await cerca(page, "calma")
  await page.waitForTimeout(400)
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k)!)
    s.ric.principale[0][2][0] = 999999
    localStorage.setItem(k, JSON.stringify(s))
  }, CHIAVE_SESSIONE)
  await page.reload()
  await expect(h1(page, "Moodset")).toBeVisible()
})

test("11. scheda aperta oltre mezzanotte: la sfida riparte dalla prima domanda", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T23:58:00") })
  await finoAllaTavola(page, "calma")
  await scheda(page, "Composizione")
  await bottone(page, "Inizia la sfida").click()
  await page.getByRole("radio").first().click()
  await bottone(page, "Conferma").click()
  await bottone(page, "Avanti").click()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.clock.fastForward("10:00")
  await page.getByRole("button", { name: /la sfida/ }).click()
  await expect(page.getByRole("dialog").getByRole("heading")).toHaveText("Domanda 1 di 3")
})
