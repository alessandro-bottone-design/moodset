import { test, expect, finoAllaTavola, impronta, dimensioniPNG, scarica } from "./aiuti"

test.describe("rotte", () => {
  test("una rotta sconosciuta mostra la prima schermata", async ({ page }) => {
    await page.goto("/inesistente")
    await expect(page.getByRole("heading", { level: 1, name: "Moodset" })).toBeVisible()
  })

  for (const rotta of ["/direzione", "/moodboard"]) {
    test(`${rotta} aperta direttamente porta a /`, async ({ page }) => {
      await page.goto(rotta)
      await expect(page).toHaveURL(/\/$/)
      await expect(page.getByRole("heading", { level: 1, name: "Moodset" })).toBeVisible()
    })
  }

  test("ricarica su /moodboard riporta a /", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await expect(page).toHaveURL(/\/moodboard$/)
    await page.reload()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole("heading", { level: 1, name: "Moodset" })).toBeVisible()
  })

  test("le direzioni dirette conservano ?essenziale", async ({ page }) => {
    await page.goto("/moodboard?essenziale")
    await expect(page).toHaveURL(/\/\?essenziale$/)
  })

  test("nessun dato salvato nel browser", async ({ page, context }) => {
    await finoAllaTavola(page, "calma")
    const dati = await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
      cookie: document.cookie,
    }))
    expect(dati).toEqual({ local: 0, session: 0, cookie: "" })
    expect(await context.cookies()).toEqual([])
  })
})

test.describe("versione essenziale", () => {
  test("parametro conservato, niente animazioni, PNG identico", async ({ page }) => {
    await page.goto("/?essenziale")
    await expect(page.getByRole("button", { name: "Versione essenziale" })).toHaveAttribute("aria-pressed", "true")
    await expect(page.getByRole("button", { name: /animazioni/ })).toHaveCount(0)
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
    const p2 = await page.context().newPage()
    await finoAllaTavola(p2, "calma")
    const completa = await dimensioniPNG(await scarica(p2))
    expect(impronta(completa.buf)).toBe(impronta(essenziale.buf))
  })

  test("il pulsante attiva e disattiva l'indirizzo ?essenziale", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Versione essenziale" }).click()
    await expect(page).toHaveURL(/\?essenziale$/)
    await page.getByRole("button", { name: "Versione essenziale" }).click()
    await expect(page).toHaveURL(/\/$/)
  })
})

test.describe("riduci movimento", () => {
  test.use({ reducedMotion: "reduce" })
  test("0 animazioni su tutte le schermate e nessun pulsante «Ferma animazioni»", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("button", { name: /animazioni/ })).toHaveCount(0)
    await page.getByRole("button", { name: "calma", exact: true }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeVisible()
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    await page.locator("fieldset label").first().click()
    await page.getByRole("button", { name: /Crea moodboard/ }).click()
    await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeVisible()
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    await expect(page.getByRole("button", { name: /animazioni/ })).toHaveCount(0)
  })

  test("«Ferma animazioni» spegne le animazioni quando non c'è la preferenza di sistema", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "no-preference" })
    const page = await ctx.newPage()
    await page.goto("/")
    await page.getByRole("button", { name: "Ferma animazioni" }).click()
    await expect(page.getByRole("button", { name: "Riavvia animazioni" })).toBeVisible()
    await page.getByRole("button", { name: "calma", exact: true }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeVisible()
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    await ctx.close()
  })
})
