import { test, expect, cerca, creaBtn, finoAllaTavola, scegliDirezione } from "./aiuti"

const accenti = (page: import("@playwright/test").Page) =>
  page.locator('button[data-variant="default"]:visible')

test.describe("un solo pulsante con l'accento per schermata", () => {
  test("schermata 1", async ({ page }) => {
    await page.goto("/")
    await expect(accenti(page)).toHaveCount(1)
    await expect(accenti(page)).toHaveText(/Cerca/)
  })

  test("schermata 2", async ({ page }) => {
    await cerca(page, "calma")
    await expect(accenti(page)).toHaveCount(1)
    await expect(accenti(page)).toHaveText(/Crea moodboard/)
  })

  test("schermata 3 e quiz", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await expect(accenti(page)).toHaveCount(1)
    await expect(accenti(page)).toHaveText(/Scarica PNG/)
    await page.getByRole("button", { name: "Inizia la sfida" }).click()
    const dialog = page.getByRole("dialog")
    await expect(dialog.locator('button[data-variant="default"]')).toHaveCount(1)
  })
})

test.describe("tavola", () => {
  test("campioni proporzionati e codice dentro il proprio riquadro", async ({ page, isMobile }) => {
    await finoAllaTavola(page, "nostalgia")
    await page.waitForTimeout(800)
    const misure = await page.$$eval(".pezzo.colore", (pezzi) =>
      pezzi.map((p) => {
        const r = p.getBoundingClientRect()
        const t = p.querySelector(".tinta")!.getBoundingClientRect()
        const c = p.querySelector(".codice") as HTMLElement
        const cr = c.getBoundingClientRect()
        return {
          alt: r.height, tinta: t.height, larg: r.width, tintaLarg: t.width,
          codiceFuori: cr.bottom > r.bottom + 1 || c.scrollHeight > c.clientHeight + 1,
          fontPx: parseFloat(getComputedStyle(c).fontSize),
        }
      }),
    )
    expect(misure).toHaveLength(5)
    for (const m of misure) {
      expect(m.codiceFuori, "testo del colore sotto o oltre il riquadro").toBe(false)
      expect(m.tintaLarg).toBeCloseTo(m.larg, 0)
      expect(m.fontPx).toBeGreaterThanOrEqual(14)
      if (!isMobile) expect(m.tinta / m.alt).toBeCloseTo(170 / 250, 1)
      expect(m.tinta).toBeGreaterThanOrEqual(isMobile ? 48 : 60)
    }
  })

  test("senza scelta il pulsante Crea resta nella pagina", async ({ page }) => {
    await cerca(page, "calma")
    await scegliDirezione(page, 0)
    await expect(creaBtn(page)).toBeVisible()
  })
})
