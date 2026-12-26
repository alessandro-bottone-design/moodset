import { readFileSync } from "node:fs"
import { test as base, type Page } from "@playwright/test"
import {
  test, expect, cerca, CHIAVE_SESSIONE, finoAllaTavola, fotoCaricate, pezzo, scarica, scegliDirezione, scheda, sessione,
} from "./aiuti"

const CATALOGO = /\/assets\/catalogo-[\w-]+\.js$/
const h1 = (page: Page, name: string) => page.getByRole("heading", { level: 1, name })
const nomi = (page: Page) => page.locator("fieldset label span[id$='-n']").allTextContents()

/** Aspetta che il salvataggio (ritardato di 200 ms) sia arrivato. */
const salvata = (page: Page, controllo: (s: any) => unknown) => // eslint-disable-line @typescript-eslint/no-explicit-any
  expect.poll(async () => !!controllo(await sessione(page))).toBe(true)

/** Riscrive la sessione come farebbe chi la modifica a mano, poi ricarica. */
async function manometti(page: Page, f: string) {
  await page.waitForTimeout(400)
  await page.evaluate(([k, codice]) => {
    const s = JSON.parse(localStorage.getItem(k)!)
    new Function("s", codice)(s)
    localStorage.setItem(k, JSON.stringify(s))
  }, [CHIAVE_SESSIONE, f])
  await page.reload()
}

test.describe("ripresa dopo ricarica", () => {
  test("/direzione: stesse direzioni e stessa scelta", async ({ page }) => {
    await cerca(page, "nostalgia")
    await page.getByRole("button", { name: "Altre 3" }).click()
    await expect(page.getByRole("status").filter({ hasText: "Ecco altre 3" })).toBeAttached()
    await scegliDirezione(page, 2)
    const prima = await nomi(page)
    await salvata(page, (s) => s?.scelta === 2)
    await page.reload()
    await expect(page).toHaveURL(/\/direzione$/)
    await expect(h1(page, "Scegli la direzione")).toBeVisible()
    expect(await nomi(page)).toEqual(prima)
    await expect(page.getByRole("radio").nth(2)).toBeChecked()
  })

  test("/moodboard: tavola, blocco, sblocchi, composizione e font", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await pezzo(page, "Colore", 1).click()
    await page.getByRole("button", { name: "Blocca", exact: true }).click()
    await scarica(page)
    await scheda(page, "Composizione")
    await page.getByRole("button", { name: "Diagonale", exact: true }).click()
    await page.getByRole("radio", { name: "Space Mono" }).click()
    const pezzi = () => page.locator(".tavola .pezzo").evaluateAll((p) => p.map((e) => e.getAttribute("aria-label")))
    const prima = await pezzi()
    await salvata(page, (s) => s?.tavola?.font === "Space Mono")

    await page.reload()
    await expect(page).toHaveURL(/\/moodboard$/)
    await expect(h1(page, "La tua moodboard")).toBeVisible()
    await fotoCaricate(page, ".tavola img")
    expect(await pezzi()).toEqual(prima)
    await expect(page.getByRole("button", { name: /^Colore 1:.*, bloccato$/ })).toBeVisible()
    await scheda(page, "Composizione")
    await expect(page.getByRole("button", { name: "Diagonale", exact: true })).toHaveAttribute("aria-pressed", "true")
    await expect(page.getByRole("radio", { name: "Space Mono" })).toBeChecked()
    await expect(page.getByText("Aperte 2 di 4.")).toBeVisible()
  })

  test("«Riprendi» in home riapre il lavoro", async ({ page }) => {
    await finoAllaTavola(page, "calma", 1)
    await pezzo(page, "Immagine", 2).click()
    await page.getByRole("button", { name: "Blocca", exact: true }).click()
    await page.getByRole("button", { name: "Nuova parola" }).click()
    await expect(h1(page, "Moodset")).toBeVisible()
    await page.getByRole("link", { name: "Riprendi calma, Salvia" }).click()
    await expect(h1(page, "La tua moodboard")).toBeVisible()
    await expect(page.getByRole("button", { name: /^Immagine 2:.*, bloccato$/ })).toBeVisible()
  })

  test("giorno nuovo: il quiz riparte, gli sblocchi restano", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await scarica(page)
    await salvata(page, (s) => s?.scaricate?.length === 1)
    await manometti(page, `s.quiz = { fase: "fine", n: 3, giuste: 2, risposta: null }`)
    // stesso giorno: la sfida risulta completata
    await scheda(page, "Composizione")
    await expect(page.getByRole("heading", { name: "Sfida completata" })).toBeVisible()
    await manometti(page, `s.giornoQuiz = "2020-01-01"`)
    await scheda(page, "Composizione")
    await expect(page.getByRole("button", { name: "Inizia la sfida" })).toBeVisible()
    await expect(page.getByText("Aperte 2 di 4.")).toBeVisible()
  })
})

test.describe("sessione rovinata", () => {
  for (const testo of [
    "{{{", "null", "[]", '"ciao"', '{"parola":5,"tavola":1,"scaricate":"tutte","quiz":{}}',
    '{"parola":"calma","tavola":{"chiave":"x"},"direzioniAI":[null],"ric":{"temi":"no"},"sel":7,"scelta":-1}',
  ]) {
    test(`localStorage con «${testo.slice(0, 30)}» non rompe nulla`, async ({ page }) => {
      await page.goto("/")
      await page.evaluate(([k, v]) => {
        localStorage.setItem(k, v)
        localStorage.setItem("moodset.cronologia.v2", v)
      }, [CHIAVE_SESSIONE, testo])
      for (const rotta of ["/moodboard", "/direzione"]) {
        await page.goto(rotta)
        await expect(h1(page, "Moodset")).toBeVisible()
      }
      await finoAllaTavola(page, "calma")
    })
  }

  test("indice di foto fuori catalogo: la tavola si scarta", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await manometti(page, `s.tavola.immagini[0] = { tipo: "foto", n: 999999, bloccato: false }`)
    await expect(page).toHaveURL(/\/$/)
    await expect(h1(page, "Moodset")).toBeVisible()
    await expect(page.getByRole("link", { name: /^Riprendi/ })).toHaveCount(0)
  })

  test("tema fuori catalogo: la ricerca si scarta", async ({ page }) => {
    await cerca(page, "calma")
    await manometti(page, `s.ric.temi = [999]`)
    await expect(page).toHaveURL(/\/$/)
    await expect(h1(page, "Moodset")).toBeVisible()
  })
})

// il catalogo bloccato produce per forza una richiesta fallita: qui si contano solo le eccezioni
for (const rotta of ["/moodboard", "/direzione"]) {
  base(`catalogo che non arriva riaprendo ${rotta}: l'app si apre e il lavoro non si perde`, async ({ page }) => {
    const eccezioni: string[] = []
    page.on("pageerror", (e) => eccezioni.push(e.message))
    await page.route(/\/api\/moodboard(\?|$)/, (r) => r.fulfill({ json: { errore: "chiavi-mancanti" } }))
    if (rotta === "/moodboard") await finoAllaTavola(page, "calma")
    else await cerca(page, "calma")
    await salvata(page, (s) => (rotta === "/moodboard" ? s?.tavola : s?.ric))
    const prima = await sessione(page)

    await page.route(CATALOGO, (r) => r.abort())
    await page.reload()
    await expect(h1(page, "Moodset")).toBeVisible()
    await page.waitForTimeout(600)
    expect(await sessione(page), "la sessione ridotta non va salvata").toEqual(prima)

    await page.unroute(CATALOGO)
    await page.goto(rotta)
    await expect(h1(page, rotta === "/moodboard" ? "La tua moodboard" : "Scegli la direzione")).toBeVisible()
    expect(eccezioni).toEqual([])
  })
}

test("«Riprendi» dopo aver cercato un'altra parola: Cambia usa ancora i temi della moodboard", async ({ page }) => {
  await finoAllaTavola(page, "calma")
  await page.getByRole("button", { name: "Nuova parola" }).click()
  await cerca(page, "sushi")
  await page.getByRole("button", { name: "Indietro" }).click()
  await page.getByRole("link", { name: /^Riprendi calma/ }).click()
  await expect(page.getByRole("button", { name: "Cambia direzione" })).toHaveCount(0)
  const catalogo = JSON.parse(readFileSync("src/data/catalogo.json", "utf8")) as
    { parole: Record<string, number[]>; foto: [number, string][] }
  for (let i = 0; i < 4; i++) {
    await page.getByRole("button", { name: "Cambia", exact: true }).click()
    const alt = (await pezzo(page, "Immagine", 1).getAttribute("aria-label"))!.replace("Immagine 1: ", "")
    expect(catalogo.foto.filter((f) => f[1] === alt).some((f) => catalogo.parole.calma.includes(f[0])), alt).toBe(true)
  }
})
