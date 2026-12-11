import { test, expect, cerca, creaBtn, creaMoodboard, dimensioniPNG, fotoCaricate, scarica, scegliDirezione } from "./aiuti"

test.describe("flusso «nostalgia»", () => {
  test("3 direzioni con foto, errore senza scelta, tavola, Approva/Cambia, PNG 1920×1080", async ({ page }) => {
    await cerca(page, "nostalgia")
    await expect(page).toHaveURL(/\/direzione$/)

    // 3 direzioni, ognuna con una foto davvero caricata
    await expect(page.getByRole("radio")).toHaveCount(3)
    await fotoCaricate(page, 'fieldset img')
    expect(await page.locator("fieldset img").count()).toBe(3)

    // Crea senza scelta: errore e focus sul primo radio
    await creaBtn(page).click()
    await expect(page.getByRole("alert").filter({ hasText: "Prima scegli una direzione" })).toBeVisible()
    await expect(page).toHaveURL(/\/direzione$/)

    await scegliDirezione(page, 0)
    await expect(page.getByRole("alert").filter({ hasText: "Prima scegli" })).toHaveCount(0)
    await creaMoodboard(page)

    // tavola: 5 immagini e 5 colori, tutte le foto caricate
    const tavola = page.getByRole("group", { name: /Moodboard: 5 immagini e 5 colori/ })
    await expect(tavola.getByRole("button", { name: /^Immagine \d/ })).toHaveCount(5)
    await expect(tavola.getByRole("button", { name: /^Colore \d/ })).toHaveCount(5)
    await fotoCaricate(page, ".tavola img")

    // Approva / Cambia sul colore 1
    await page.getByRole("button", { name: "Approva" }).click()
    await expect(page.getByRole("button", { name: /^Colore 1:.*approvato/ })).toBeVisible()
    await expect(page.getByText("1 di 10 approvati")).toBeVisible()
    const prima = await page.getByRole("button", { name: /^Colore 1:/ }).getAttribute("aria-label")
    await page.getByRole("button", { name: "Cambia", exact: true }).click({ force: true })
    await expect(page.getByText("È approvato: togli l'approvazione per cambiarlo.")).toBeVisible()
    await page.getByRole("button", { name: "Togli approvazione" }).click()
    await page.getByRole("button", { name: "Cambia", exact: true }).click({ force: true })
    await expect(page.getByText(/^Nuovo colore:/)).toBeVisible()
    expect(await page.getByRole("button", { name: /^Colore 1:/ }).getAttribute("aria-label")).not.toBe(prima)

    // PNG: 1920×1080
    const d = await scarica(page)
    expect(d.suggestedFilename()).toBe("moodboard-nostalgia.png")
    const { w, h } = await dimensioniPNG(d)
    expect({ w, h }).toEqual({ w: 1920, h: 1080 })
    await expect(page.getByText(/Scaricata: moodboard-nostalgia\.png/)).toBeVisible()
  })

  test("Altre 3 cambia le direzioni e Indietro torna alla prima schermata", async ({ page }) => {
    await cerca(page, "nostalgia")
    const nomi = () => page.locator("fieldset label span.text-2xl").allTextContents()
    const primi = await nomi()
    await page.getByRole("button", { name: "Altre 3" }).click()
    await expect.poll(nomi).not.toEqual(primi)
    await page.getByRole("button", { name: "Indietro" }).click()
    await expect(page).toHaveURL(/\/$/)
  })
})
