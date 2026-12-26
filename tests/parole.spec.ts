import { test as base } from "@playwright/test"
import { test, expect, API, cerca, creaMoodboard, fotoCaricate, parolaInput, pezzo, scegliDirezione } from "./aiuti"

const nomiDirezioni = (page: import("@playwright/test").Page) =>
  page.locator("fieldset label span[id$='-n']").allTextContents()

test.describe("parole", () => {
  test("parola principale: direzioni scritte a mano («calma»)", async ({ page }) => {
    await cerca(page, "calma")
    expect(await nomiDirezioni(page)).toEqual(["Nebbia", "Salvia", "Duna"])
    await expect(page.getByText(/non è nel catalogo/)).toHaveCount(0)
    await fotoCaricate(page, "fieldset img")
    await scegliDirezione(page, 1)
    await creaMoodboard(page)
    await expect(page.getByText("Parola «calma», direzione Salvia.")).toBeAttached()
  })

  test("parola riconosciuta non principale: Chiara, Scura, Vivace («oceano»)", async ({ page }) => {
    await cerca(page, "oceano")
    expect(await nomiDirezioni(page)).toEqual(["Chiara", "Scura", "Vivace"])
    await fotoCaricate(page, "fieldset img")
    await scegliDirezione(page, 2)
    await creaMoodboard(page)
    await fotoCaricate(page, ".tavola img")
  })

  test("frase con più parole: dice cosa ha riconosciuto", async ({ page }) => {
    await cerca(page, "oceano e laguna di sera")
    await expect(page.getByText(/Ho riconosciuto: .*oceano.*laguna/)).toBeVisible()
  })

  test("parola con accento e plurale", async ({ page }) => {
    await cerca(page, "Città")
    await expect(page.getByRole("radio")).toHaveCount(3)
    await expect(page.getByText(/non è nel catalogo/)).toHaveCount(0)
  })

  test("parola fuori catalogo: illustrazioni e avviso su schermata 2 e 3", async ({ page }) => {
    await cerca(page, "zorbo")
    await expect(page.getByText(/«zorbo» non è nel catalogo di foto/)).toBeVisible()
    await expect(page.locator("fieldset img")).toHaveCount(0)
    await expect(page.locator("fieldset canvas")).toHaveCount(15)
    await scegliDirezione(page, 0)
    await creaMoodboard(page)
    await expect(page.getByText(/«zorbo» non è nel catalogo di foto/)).toBeVisible()
    await expect(page.locator(".tavola canvas")).toHaveCount(5)
    await pezzo(page, "Immagine", 1).click()
    await page.getByRole("button", { name: "Cambia", exact: true }).click()
    await expect(page.getByText(/^Nuova immagine:/)).toBeVisible()
  })

  test("parola vuota: errore e focus sul campo", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Cerca" }).click()
    await expect(page.getByRole("alert").filter({ hasText: "Scrivi una parola o scegli un esempio." })).toBeVisible()
    await expect(parolaInput(page)).toBeFocused()
    await expect(page).toHaveURL(/\/$/)
    // solo spazi: stesso errore
    await parolaInput(page).fill("   ")
    await page.getByRole("button", { name: "Cerca" }).click()
    await expect(page.getByRole("alert").filter({ hasText: "Scrivi una parola" })).toBeVisible()
  })

  for (const parola of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
    test(`«${parola}» non rompe nulla`, async ({ page }) => {
      await cerca(page, parola)
      await expect(page.getByRole("radio")).toHaveCount(3)
      await expect(page.getByText(new RegExp(`«${parola.toLowerCase()}» non è nel catalogo`))).toBeVisible()
      await scegliDirezione(page, 0)
      await creaMoodboard(page)
      await expect(page.getByRole("button", { name: /^Colore \d/ })).toHaveCount(5)
    })
  }

  test("i quattro esempi funzionano", async ({ page }) => {
    for (const e of ["calma", "energia", "nostalgia", "lusso"]) {
      await page.goto("/")
      await page.getByRole("button", { name: e, exact: true }).click()
      await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeVisible()
      await expect(page.getByRole("radio")).toHaveCount(3)
    }
  })
})

/** Una risposta dell'AI che non arriva mai, e l'elenco delle richieste interrotte dalla pagina. */
async function apiCheNonRisponde(page: import("@playwright/test").Page) {
  const chiamate: string[] = []
  const interrotte: string[] = []
  await page.route(API, (r) => {
    chiamate.push(r.request().method())
  })
  page.on("requestfailed", (r) => {
    if (API.test(r.url())) interrotte.push(r.method())
  })
  return { chiamate, interrotte }
}

test.describe("attesa e guasti dell'AI", () => {
  test("la prima ricerca è una GET con la parola normalizzata", async ({ page }) => {
    const indirizzi: string[] = []
    page.on("request", (r) => {
      if (API.test(r.url())) indirizzi.push(`${r.method()} ${new URL(r.url()).searchParams.get("parola")}`)
    })
    await cerca(page, "  Calma  ")
    expect(indirizzi).toEqual(["GET calma"])
  })

  test("home: «Usa il catalogo» dopo 6 secondi, interrompe la richiesta", async ({ page }) => {
    await page.clock.install()
    const { chiamate, interrotte } = await apiCheNonRisponde(page)
    await page.goto("/")
    await parolaInput(page).fill("calma")
    await page.getByRole("button", { name: "Cerca" }).click()
    await expect(page.getByRole("status").filter({ hasText: "Cerco tre direzioni" })).toBeVisible()
    const catalogo = page.getByRole("button", { name: "Usa il catalogo" })
    await page.clock.runFor(5000)
    await expect(catalogo).toHaveCount(0)
    await page.clock.runFor(1500)
    await expect(page.getByRole("status").filter({ hasText: "Ci vuole ancora un momento" })).toBeVisible()
    await catalogo.click()
    await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeVisible()
    await expect(page.getByRole("radio")).toHaveCount(3)
    expect(chiamate).toEqual(["GET"])
    await expect.poll(() => interrotte).toEqual(["GET"])
  })

  test("direzione: «Usa il catalogo» su «Altre 3», il focus non si perde", async ({ page }) => {
    await page.clock.install()
    await cerca(page, "calma")
    const nomi = await nomiDirezioni(page)
    const { chiamate, interrotte } = await apiCheNonRisponde(page)
    await page.getByRole("button", { name: "Altre 3" }).click()
    const catalogo = page.getByRole("button", { name: "Usa il catalogo" })
    await page.clock.runFor(5000)
    await expect(catalogo).toHaveCount(0)
    await page.clock.runFor(1500)
    // da tastiera: in Safari un clic non dà il focus ai pulsanti, quindi non c'è focus da perdere
    await catalogo.press("Enter")
    await expect.poll(() => nomiDirezioni(page)).not.toEqual(nomi)
    await expect(page.getByRole("button", { name: "Altre 3" })).toBeFocused()
    expect(chiamate).toEqual(["POST"])
    await expect.poll(() => interrotte).toEqual(["POST"])
  })
})

// qui il 503 è voluto: la sorveglianza normale lo segnalerebbe
base("errore 503: si passa al catalogo, in home e su «Altre 3»", async ({ page }) => {
  const eccezioni: string[] = []
  page.on("pageerror", (e) => eccezioni.push(e.message))
  await page.route(API, (r) => r.fulfill({ status: 503, json: { errore: "servizio-non-disponibile" } }))
  await cerca(page, "calma")
  const nomi = await nomiDirezioni(page)
  expect(nomi).toEqual(["Nebbia", "Salvia", "Duna"])
  await page.getByRole("button", { name: "Altre 3" }).click()
  await expect.poll(() => nomiDirezioni(page)).not.toEqual(nomi)
  await expect(page.getByRole("status").filter({ hasText: "di riserva:" })).toBeAttached()
  expect(eccezioni).toEqual([])
})
