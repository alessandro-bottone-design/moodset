import { test, expect, dimensioniPNG, finoAllaTavola, impronta, scarica, scaricaBtn } from "./aiuti"

test.describe("download, sblocchi e quiz", () => {
  test("errore di download simulato e Riprova", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await page.getByLabel("Strumento demo: simula un errore di download").check()
    await scaricaBtn(page).click()
    await expect(page.getByRole("alert").filter({ hasText: "Non riesco a creare l'immagine" })).toBeVisible()
    await expect(page.getByText("3 di 4 moodboard")).toBeVisible()
    const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Riprova" }).click()])
    const { w, h } = await dimensioniPNG(d)
    expect({ w, h }).toEqual({ w: 1920, h: 1080 })
    await expect(page.getByRole("alert").filter({ hasText: "Non riesco" })).toHaveCount(0)
    await expect(page.getByText("4 di 4 moodboard")).toBeVisible()
  })

  test("sblocco dei font alla 4ª moodboard e PNG col font scelto", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await expect(page.getByText("3 di 4 moodboard")).toBeVisible()
    await expect(page.getByRole("radiogroup", { name: "Font del titolo" })).toHaveCount(0)

    const archivo = await dimensioniPNG(await scarica(page))
    await expect(page.getByText("4 di 4 moodboard")).toBeVisible()
    await expect(page.getByRole("heading", { name: "Sbloccati nuovi font!" })).toBeVisible()

    // riscaricare la stessa moodboard non fa salire il contatore
    await scarica(page)
    await expect(page.getByText("4 di 4 moodboard")).toBeVisible()

    const gruppo = page.getByRole("radiogroup", { name: "Font del titolo" })
    await expect(gruppo.getByRole("radio")).toHaveCount(4)
    await gruppo.getByRole("radio", { name: "Oswald" }).click()
    await expect(page.locator(".tavola-titolo")).toHaveCSS("font-family", /Oswald/)
    await expect.poll(() => page.evaluate(() => document.fonts.check('700 20px "Oswald"'))).toBe(true)

    const oswald = await dimensioniPNG(await scarica(page))
    expect({ w: oswald.w, h: oswald.h }).toEqual({ w: 1920, h: 1080 })
    expect(impronta(oswald.buf), "il PNG con Oswald è diverso da quello con Archivo").not.toBe(impronta(archivo.buf))

    for (const f of ["Playfair Display", "Space Mono"]) {
      await gruppo.getByRole("radio", { name: f }).click()
      await expect(page.locator(".tavola-titolo")).toHaveCSS("font-family", new RegExp(f))
      await expect.poll(() => page.evaluate((n) => document.fonts.check(`700 20px "${n}"`), f)).toBe(true)
    }
  })

  test("quiz: 3 domande con spiegazione, chiusura e focus restituito", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    const apri = page.getByRole("button", { name: "Inizia la sfida" })
    await apri.click()
    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()

    // Esc dopo una risposta: passa alla domanda successiva, focus al pulsante «Riprendi»
    await expect(dialog.getByRole("heading", { name: "Domanda 1 di 3" })).toBeVisible()
    await dialog.getByRole("button", { name: "Conferma" }).click()
    await expect(dialog.getByText("Scegli una risposta.")).toBeVisible()
    await dialog.getByRole("radio").first().click()
    await dialog.getByRole("button", { name: "Conferma" }).click()
    await expect(dialog.locator("#spiega")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    const riprendi = page.getByRole("button", { name: "Riprendi la sfida" })
    await expect(riprendi).toBeFocused()

    await riprendi.click()
    await expect(dialog.getByRole("heading", { name: "Domanda 2 di 3" })).toBeVisible()
    for (let n = 2; n <= 3; n++) {
      await dialog.getByRole("radio").nth(1).click()
      await dialog.getByRole("button", { name: "Conferma" }).click()
      await expect(dialog.locator("#spiega")).toBeVisible()
      await expect(dialog.locator("#spiega")).not.toBeEmpty()
      await dialog.getByRole("button", { name: "Avanti" }).click()
    }
    await expect(dialog.getByRole("heading", { name: "Sfida completata" })).toBeVisible()
    await expect(dialog.getByText(/Hai risposto bene a \d domand[ae] su 3/)).toBeVisible()
    await dialog.getByRole("button", { name: "Chiudi" }).last().click()
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole("heading", { name: "Sfida completata" })).toBeVisible()
    // il pulsante non c'è più: il focus va al titolo dell'esito, non nel vuoto
    await expect(page.getByRole("heading", { name: "Sfida completata" })).toBeFocused()
  })
})
