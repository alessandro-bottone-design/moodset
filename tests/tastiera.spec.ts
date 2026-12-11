import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"
import { test, expect, creaBtn, dimensioniPNG, finoAllaTavola, parolaInput, scaricaBtn, tabFinoA } from "./aiuti"

const ETICHETTE = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

async function senzaViolazioni(page: Page) {
  // le entrate dei blocchi durano al massimo ~0,6 s: axe misura il contrasto a opacità piena
  await page.waitForTimeout(800)
  const r = await new AxeBuilder({ page }).withTags(ETICHETTE).analyze()
  expect(
    r.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(" | ")})`),
  ).toEqual([])
}

test.describe("tastiera e focus", () => {
  // In Safari/WebKit su macOS Tab salta link e pulsanti salvo l'opzione «Tab evidenzia ogni elemento»: serve Alt+Tab
  test.skip(({ browserName }) => browserName === "webkit", "Tab in Safari segue le impostazioni di macOS")
  test("percorso completo solo da tastiera, focus sull'h1, titolo aggiornato", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveTitle("Moodset: Parola")

    await page.keyboard.press("Tab")
    const skip = page.getByRole("link", { name: "Vai al contenuto" })
    await expect(skip).toBeFocused()

    await tabFinoA(page, parolaInput(page))
    await page.keyboard.type("calma")
    await page.keyboard.press("Enter")

    const h2 = page.getByRole("heading", { level: 1, name: "Scegli la direzione" })
    await expect(h2).toBeFocused()
    await expect(page).toHaveTitle("Moodset: Direzione")

    // senza scelta, Crea moodboard dà errore e porta il focus sulla direzione
    await tabFinoA(page, creaBtn(page))
    await page.keyboard.press("Enter")
    await expect(page.getByRole("alert").filter({ hasText: "Prima scegli una direzione" })).toBeVisible()
    await expect(page.locator('input[name="direzione"]').first()).toBeFocused()

    await page.keyboard.press("Space")
    await expect(page.getByRole("radio").first()).toBeChecked()
    await tabFinoA(page, creaBtn(page))
    await page.keyboard.press("Enter")

    const h3 = page.getByRole("heading", { level: 1, name: "La tua moodboard" })
    await expect(h3).toBeFocused()
    await expect(page).toHaveTitle("Moodset: Moodboard")

    // seleziona un colore e approva da tastiera
    const col2 = page.getByRole("button", { name: /^Colore 2:/ })
    await tabFinoA(page, col2)
    await page.keyboard.press("Enter")
    await expect(col2).toHaveAttribute("aria-pressed", "true")
    await tabFinoA(page, page.getByRole("button", { name: "Approva" }), 15)
    await page.keyboard.press("Enter")
    await expect(page.getByRole("button", { name: /^Colore 2:.*approvato/ })).toBeVisible()

    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Shift+Tab")
    const [d] = await Promise.all([
      page.waitForEvent("download"),
      (async () => {
        await tabFinoA(page, scaricaBtn(page), 15)
        await page.keyboard.press("Enter")
      })(),
    ])
    expect((await dimensioniPNG(d)).w).toBe(1920)

    // indietro con la tastiera: il focus va all'h1 della schermata
    await tabFinoA(page, page.getByRole("button", { name: "Cambia direzione" }), 15)
    await page.keyboard.press("Enter")
    await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeFocused()
    await expect(page).toHaveTitle("Moodset: Direzione")
  })

  test("il contorno del focus è sempre visibile sui comandi", async ({ page }) => {
    await page.goto("/")
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab")
      const stile = await page.evaluate(() => {
        const s = getComputedStyle(document.activeElement as Element)
        return { w: parseFloat(s.outlineWidth), st: s.outlineStyle }
      })
      expect(stile.st).not.toBe("none")
      expect(stile.w).toBeGreaterThanOrEqual(2)
    }
  })
})

test.describe("accessibilità automatica (axe, WCAG 2.2 AA)", () => {
  test("schermata 1: parola", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await page.waitForTimeout(500)
    await senzaViolazioni(page)
  })

  test("schermata 1 con errore visibile", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Cerca" }).click()
    await expect(page.getByRole("alert").filter({ hasText: "Scrivi una parola" })).toBeVisible()
    await senzaViolazioni(page)
  })

  test("schermata 2: direzione (foto e illustrazioni, anche con errore)", async ({ page }) => {
    for (const parola of ["nostalgia", "zorbo"]) {
      await page.goto("/")
      await parolaInput(page).fill(parola)
      await page.getByRole("button", { name: "Cerca" }).click()
      await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeVisible()
      await page.waitForTimeout(800)
      await senzaViolazioni(page)
      await creaBtn(page).click()
      await expect(page.getByRole("alert").filter({ hasText: "Prima scegli" })).toBeVisible()
      await senzaViolazioni(page)
    }
  })

  test("schermata 3: moodboard (elemento selezionato e approvato)", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    await page.waitForTimeout(800)
    await senzaViolazioni(page)
    await page.getByRole("button", { name: /^Immagine 2:/ }).click()
    await page.getByRole("button", { name: "Approva" }).click()
    await senzaViolazioni(page)
  })

  test("schermata 3: moodboard con errore di download", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await page.getByLabel("Strumento demo: simula un errore di download").check()
    await scaricaBtn(page).click()
    await expect(page.getByRole("button", { name: "Riprova" })).toBeVisible()
    await senzaViolazioni(page)
  })

  test("schermata 3: font sbloccati", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    const [d] = await Promise.all([page.waitForEvent("download"), scaricaBtn(page).click()])
    await d.path()
    await expect(page.getByRole("radiogroup", { name: "Font del titolo" })).toBeVisible()
    await senzaViolazioni(page)
  })

  test("dialog del quiz (domanda, spiegazione, fine)", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await page.getByRole("button", { name: "Inizia la sfida" }).click()
    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()
    await page.waitForTimeout(400)
    await senzaViolazioni(page)
    await dialog.getByRole("radio").first().click()
    await dialog.getByRole("button", { name: "Conferma" }).click()
    await expect(dialog.locator("#spiega")).toBeVisible()
    await senzaViolazioni(page)
    for (let i = 0; i < 3; i++) {
      if (i > 0) {
        await dialog.getByRole("radio").first().click()
        await dialog.getByRole("button", { name: "Conferma" }).click()
      }
      await dialog.getByRole("button", { name: "Avanti" }).click()
    }
    await expect(dialog.getByRole("heading", { name: "Sfida completata" })).toBeVisible()
    await senzaViolazioni(page)
  })
})

test("nessuno scorrimento orizzontale", async ({ page }) => {
  const largo = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  await page.goto("/")
  expect(await largo()).toBeLessThanOrEqual(0)
  await finoAllaTavola(page, "nostalgia")
  await page.waitForTimeout(600)
  expect(await largo()).toBeLessThanOrEqual(0)
})
