import { test, expect, cerca, creaMoodboard, fotoCaricate, parolaInput, scegliDirezione } from "./aiuti"

const nomiDirezioni = (page: import("@playwright/test").Page) =>
  page.locator("fieldset label span.text-2xl").allTextContents()

test.describe("parole", () => {
  test("parola principale: direzioni scritte a mano («calma»)", async ({ page }) => {
    await cerca(page, "calma")
    expect(await nomiDirezioni(page)).toEqual(["Nebbia", "Salvia", "Duna"])
    await expect(page.getByText(/non è nel catalogo/)).toHaveCount(0)
    await fotoCaricate(page, "fieldset img")
    await scegliDirezione(page, 1)
    await creaMoodboard(page)
    await expect(page.getByText(/«calma», Salvia/)).toBeVisible()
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
    await expect(page.locator("fieldset canvas")).toHaveCount(3)
    await scegliDirezione(page, 0)
    await creaMoodboard(page)
    await expect(page.getByText(/«zorbo» non è nel catalogo di foto/)).toBeVisible()
    await expect(page.locator(".tavola canvas")).toHaveCount(5)
    await page.getByRole("button", { name: /^Immagine 1:/ }).click()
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
