import { test, expect, cerca, creaBtn, creaMoodboard, dimensioniPNG, fotoCaricate, pezzo, scarica, scegliDirezione } from "./aiuti"

test.describe("flusso «nostalgia»", () => {
  test("3 direzioni con 15 foto, errore senza scelta, tavola, Blocca/Cambia, PNG 1920×1080", async ({ page }) => {
    await cerca(page, "nostalgia")
    await expect(page).toHaveURL(/\/direzione$/)

    await expect(page.getByRole("radio")).toHaveCount(3)
    await expect(page.locator("fieldset img")).toHaveCount(15)
    await fotoCaricate(page, "fieldset img")

    // Crea senza scelta: errore e focus sul primo radio
    await creaBtn(page).click()
    await expect(page.getByRole("alert").filter({ hasText: "Prima scegli una direzione" })).toBeVisible()
    await expect(page.getByRole("radio").first()).toBeFocused()
    await expect(page).toHaveURL(/\/direzione$/)

    await scegliDirezione(page, 0)
    await expect(page.getByRole("alert").filter({ hasText: "Prima scegli" })).toHaveCount(0)
    await creaMoodboard(page)

    const tavola = page.getByRole("group", { name: "Moodboard: 5 immagini e 5 colori" })
    await expect(tavola.getByRole("button", { name: /^Immagine \d/ })).toHaveCount(5)
    await expect(tavola.getByRole("button", { name: /^Colore \d/ })).toHaveCount(5)

    // Blocca / Cambia sul colore 1
    await pezzo(page, "Colore", 1).click()
    await page.getByRole("button", { name: "Blocca", exact: true }).click()
    await expect(page.getByRole("button", { name: /^Colore 1:.*, bloccato$/ })).toBeVisible()
    const prima = await pezzo(page, "Colore", 1).getAttribute("aria-label")
    // aria-disabled: si può premere lo stesso, per sentirsi dire perché
    await page.getByRole("button", { name: "Cambia", exact: true }).click({ force: true })
    await expect(page.getByText("È bloccato: sbloccalo per cambiarlo.")).toBeVisible()
    expect(await pezzo(page, "Colore", 1).getAttribute("aria-label")).toBe(prima)
    await page.getByRole("button", { name: "Sblocca", exact: true }).click()
    await page.getByRole("button", { name: "Cambia", exact: true }).click()
    await expect(page.getByText(/^Nuovo colore:/)).toBeVisible()
    expect(await pezzo(page, "Colore", 1).getAttribute("aria-label")).not.toBe(prima)

    const d = await scarica(page)
    expect(d.suggestedFilename()).toBe("moodboard-nostalgia.png")
    const { w, h } = await dimensioniPNG(d)
    expect({ w, h }).toEqual({ w: 1920, h: 1080 })
    await expect(page.getByText(/Scaricata: moodboard-nostalgia\.png/)).toBeVisible()
  })

  test("Altre 3 cambia le direzioni e Indietro torna alla prima schermata", async ({ page }) => {
    await cerca(page, "nostalgia")
    const nomi = () => page.locator("fieldset label span[id$='-n']").allTextContents()
    const primi = await nomi()
    await page.getByRole("button", { name: "Altre 3" }).click()
    await expect.poll(nomi).not.toEqual(primi)
    await page.getByRole("button", { name: "Indietro" }).click()
    await expect(page).toHaveURL(/\/$/)
  })
})
