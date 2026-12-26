import { test, expect, CHIAVE_SESSIONE, dimensioniPNG, finoAllaTavola, impronta, scarica, sessione } from "./aiuti"

test.describe("rotte", () => {
  test("una rotta sconosciuta mostra la prima schermata", async ({ page }) => {
    await page.goto("/inesistente")
    await expect(page.getByRole("heading", { level: 1, name: "Moodset" })).toBeVisible()
  })

  for (const rotta of ["/direzione", "/moodboard"]) {
    test(`${rotta} aperta senza lavoro in corso porta a /`, async ({ page }) => {
      await page.goto(rotta)
      await expect(page).toHaveURL(/\/$/)
      await expect(page.getByRole("heading", { level: 1, name: "Moodset" })).toBeVisible()
    })
  }

  test("le rotte dirette conservano ?essenziale", async ({ page }) => {
    await page.goto("/moodboard?essenziale")
    await expect(page).toHaveURL(/\/\?essenziale$/)
  })

  test("nel browser resta solo la sessione: niente cookie né salvataggi senza richiesta", async ({ page, context }) => {
    await finoAllaTavola(page, "calma")
    await expect.poll(async () => (await sessione(page))?.tavola?.parola).toBe("calma")
    const dati = await page.evaluate(() => ({
      local: Object.keys(localStorage),
      session: sessionStorage.length,
      cookie: document.cookie,
    }))
    expect(dati).toEqual({ local: [CHIAVE_SESSIONE], session: 0, cookie: "" })
    expect(await context.cookies()).toEqual([])
  })
})

test.describe("versione essenziale", () => {
  test("parametro conservato, niente animazioni, PNG identico", async ({ page }) => {
    await page.goto("/?essenziale")
    await expect(page.getByRole("button", { name: /animazioni|essenziale/i })).toHaveCount(0)
    await page.getByLabel("Parola o emozione").fill("calma")
    await page.getByRole("button", { name: "Cerca" }).click()
    await expect(page).toHaveURL(/\/direzione\?essenziale$/)
    await page.locator("fieldset label").first().click()
    await page.getByRole("button", { name: /Crea moodboard/ }).click()
    await expect(page).toHaveURL(/\/moodboard\?essenziale$/)
    await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeVisible()
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    const essenziale = await dimensioniPNG(await scarica(page))

    await page.getByRole("button", { name: "Cambia direzione" }).click()
    await expect(page).toHaveURL(/\/direzione\?essenziale$/)
    await page.getByRole("button", { name: "Indietro" }).click()
    await expect(page).toHaveURL(/\/\?essenziale$/)

    // la stessa moodboard senza ?essenziale dà lo stesso PNG
    await page.waitForTimeout(300)
    await page.evaluate(() => localStorage.clear())
    await finoAllaTavola(page, "calma")
    const completa = await dimensioniPNG(await scarica(page))
    expect(impronta(completa.buf)).toBe(impronta(essenziale.buf))
  })
})

test.describe("riduci movimento", () => {
  test.use({ reducedMotion: "reduce" })
  test("0 animazioni su tutte le schermate e nessun pulsante «Ferma animazioni»", async ({ page }) => {
    const animazioni = () => page.evaluate(() => document.getAnimations().length)
    await page.goto("/")
    await expect(page.getByRole("button", { name: /animazioni/ })).toHaveCount(0)
    await page.waitForTimeout(300)
    expect(await animazioni()).toBe(0)
    await page.getByRole("button", { name: "calma", exact: true }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeVisible()
    await page.waitForTimeout(500)
    expect(await animazioni()).toBe(0)
    await page.locator("fieldset label").first().click()
    await page.getByRole("button", { name: /Crea moodboard/ }).click()
    await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeVisible()
    await page.waitForTimeout(500)
    expect(await animazioni()).toBe(0)
  })
})

test.describe("movimento", () => {
  test.use({ reducedMotion: "no-preference" })
  test("«Ferma animazioni» spegne le animazioni", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Ferma animazioni" }).click()
    await expect(page.getByRole("button", { name: "Riavvia animazioni" })).toBeVisible()
    await page.getByRole("button", { name: "calma", exact: true }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeVisible()
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    await page.locator("fieldset label").first().click()
    await page.getByRole("button", { name: /Crea moodboard/ }).click()
    await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeVisible()
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  })
})
