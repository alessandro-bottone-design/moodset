import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"
import { test, expect, cerca, creaBtn, finoAllaTavola, parolaInput, pezzo, scarica, scegliDirezione, scheda } from "./aiuti"

const accenti = (page: Page) => page.locator('button[data-variant="default"]:visible')

async function pulita(page: Page) {
  // il taglio fra schermate e gli ingressi finiscono prima dell'analisi
  await page.waitForTimeout(900)
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect.soft(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`), "axe " + page.url()).toEqual([])
}

/** Niente scorrimento orizzontale e nessun comando tagliato a destra. */
async function senzaOrizzontale(page: Page, dove: string) {
  const fuori = await page.evaluate(() => {
    const w = document.documentElement.clientWidth
    const tagliati = [...document.querySelectorAll("button, a, input, h1, h2, p, label")]
      .filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width > 2 && (r.right > w + 1 || r.left < -1) && !e.closest("[aria-hidden=true], [popover], .testi")
      })
      .map((e) => `${e.tagName} ${e.textContent?.trim().slice(0, 30)}`)
    return { scorre: document.documentElement.scrollWidth - w, tagliati }
  })
  expect.soft(fuori, dove).toEqual({ scorre: 0, tagliati: [] })
}

/** Passa per le schermate e gli stati principali, chiamando `controlla` su ciascuno. */
async function giro(page: Page, controlla: (dove: string) => Promise<void>) {
  await page.goto("/")
  await controlla("home")
  await page.getByRole("button", { name: "Cerca" }).click()
  await controlla("home con errore")
  await cerca(page, "nostalgia")
  await controlla("direzione")
  await creaBtn(page).click()
  await controlla("direzione con errore")
  await scegliDirezione(page, 0)
  await creaBtn(page).click()
  await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeVisible()
  await controlla("editor, immagine")
  await pezzo(page, "Colore", 1).click()
  await page.getByRole("button", { name: "Blocca", exact: true }).click()
  await controlla("editor, colore bloccato")
  await scheda(page, "Composizione")
  await controlla("editor, composizione")
  await page.getByRole("button", { name: "Inizia la sfida" }).click()
  await controlla("sfida")
  await page.keyboard.press("Escape")
  await scheda(page, "Esporta")
  await page.getByRole("button", { name: "Salva e condividi" }).click()
  await controlla("editor, esporta con link")
  await page.getByRole("button", { name: "Nuova parola" }).click()
  await expect(parolaInput(page)).toBeVisible()
  await controlla("home con lavoro e salvate")
}

test.describe("accessibilità e misure", () => {
  test("axe WCAG 2.2 AA sugli stati principali", async ({ page }) => {
    await giro(page, () => pulita(page))
  })

  test("a 320 px nessuno scorrimento orizzontale", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await giro(page, async (dove) => {
      await page.waitForTimeout(900)
      await senzaOrizzontale(page, dove)
    })
  })

  test("a 1280×720 ogni schermata sta nell'altezza dello schermo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await giro(page, async (dove) => {
      await page.waitForTimeout(900)
      const oltre = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
      expect.soft(oltre, "scorrimento verticale: " + dove).toBeLessThanOrEqual(0)
      await senzaOrizzontale(page, dove)
    })
  })
})

test.describe("un solo pulsante rosso", () => {
  test("home, direzione, editor e sfida", async ({ page }) => {
    await page.goto("/")
    await expect(accenti(page)).toHaveText(["Cerca"])
    await cerca(page, "calma")
    await expect(accenti(page)).toHaveText([/Crea moodboard/])
    await scegliDirezione(page, 0)
    await creaBtn(page).click()
    await expect(accenti(page)).toHaveText([/Scarica PNG/])
    await scheda(page, "Composizione")
    await expect(accenti(page)).toHaveText([/Scarica PNG/])
    await page.getByRole("button", { name: "Inizia la sfida" }).click()
    await expect(page.getByRole("dialog").locator('button[data-variant="default"]')).toHaveText(["Conferma"])
    await page.keyboard.press("Escape")
    await scheda(page, "Esporta")
    await expect(accenti(page)).toHaveText([/Scarica PNG/])
  })
})

test.describe("font", () => {
  test("Oswald sui titoli, Archivo sul testo, entrambi caricati", async ({ page }) => {
    await page.goto("/")
    const famiglia = (s: string) => page.locator(s).first().evaluate((e) => getComputedStyle(e).fontFamily)
    expect(await famiglia("h1")).toContain("Oswald")
    expect(await famiglia("body")).toContain("Archivo")
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/"/g, "")))).toEqual(
      expect.arrayContaining(["Oswald", "Archivo"]),
    )
  })

  test("il titolo della tavola usa il font scelto", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await scheda(page, "Composizione")
    for (const f of ["Playfair Display", "Space Mono", "Oswald", "Archivo"]) {
      await page.getByRole("radio", { name: f }).click()
      await expect(page.locator(".tavola-titolo")).toHaveCSS("font-family", new RegExp(f))
      await expect.poll(() => page.evaluate((n) => document.fonts.check(`700 40px "${n}"`), f)).toBe(true)
    }
  })
})

test.describe("comandi della tavola", () => {
  test("ogni pezzo è almeno 44×44 px a 1440×900; a 320 px si raggiunge con due frecce da 44 px", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    await page.waitForTimeout(900)
    const piccoli = await page.locator(".tavola .pezzo").evaluateAll((p) =>
      p.map((e) => e.getBoundingClientRect()).filter((r) => Math.round(r.width) < 44 || Math.round(r.height) < 44).length)
    expect(piccoli).toBe(0)

    // WCAG 2.5.8: dove il bersaglio è piccolo esiste un comando equivalente
    await page.setViewportSize({ width: 320, height: 640 })
    const dopo = page.getByRole("button", { name: "Pezzo successivo" })
    const r = (await dopo.boundingBox())!
    expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(44)
    const visti = []
    for (let i = 0; i < 10; i++) {
      visti.push(await page.locator('.tavola .pezzo[aria-pressed="true"]').getAttribute("aria-label"))
      await dopo.click()
    }
    expect(new Set(visti).size).toBe(10)
    await expect(page.locator('.tavola .pezzo[aria-pressed="true"]')).toHaveAttribute("aria-label", visti[0]!)
    await page.getByRole("button", { name: "Pezzo precedente" }).click()
    await expect(page.getByRole("heading", { name: "Colore 5 di 5" })).toBeVisible()
  })
})

test.describe("messaggio dell'editor a 320 px", () => {
  test("dopo il download resta leggibile e non copre la pagina", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await finoAllaTavola(page, "calma")
    await scarica(page)
    const testo = page.getByRole("status").locator("p").filter({ hasText: "Scaricata" })
    await expect(testo).toBeVisible()
    const riquadro = await testo.evaluate((e) => ({ larga: e.clientWidth, alto: e.parentElement!.offsetHeight }))
    expect.soft(riquadro.larga, "larghezza del testo").toBeGreaterThanOrEqual(160)
    expect.soft(riquadro.alto, "altezza del messaggio su 640 px").toBeLessThanOrEqual(240)
  })
})
