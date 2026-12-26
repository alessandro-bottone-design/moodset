import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"
import { test, expect, CHIAVE_SESSIONE, fotoCaricate, parolaInput } from "./aiuti"

const tavola = (cambi: object = {}) => ({
  chiave: "calma/Salvia",
  parola: "calma",
  dir: "Salvia",
  composizione: "cuneo",
  font: "Archivo",
  colori: ["#976848", "#c09266", "#f5e9da", "#311c22", "#576854"].map((hex, i) => ({ hex, nome: `Tono ${i + 1}`, bloccato: false, giri: 0 })),
  immagini: [0, 1, 2, 3, 4].map((n) => ({ tipo: "foto", n, bloccato: false })),
  ...cambi,
})
const link = (t: object) => "/moodboard?m=" + Buffer.from(JSON.stringify({ versione: 2, tavola: t })).toString("base64url")

const foto = (id: string) => ({
  id,
  url: `https://images.unsplash.com/${id}?w=1080`,
  urlPiccola: `https://images.unsplash.com/${id}?w=400`,
  alt: `Fotografia ${id}`,
  colore: "#7A6358",
  autore: `Autore ${id}`,
  linkAutore: `https://unsplash.com/@${id}`,
  linkFoto: `https://unsplash.com/photos/${id}`,
  downloadLocation: `https://api.unsplash.com/photos/${id}/download`,
})

const invito = (page: Page) => page.getByRole("heading", { level: 1, name: "Moodset funziona al computer" })

async function pulita(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([])
  const largo = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(largo, "scorrimento orizzontale").toBeLessThanOrEqual(0)
}

test.describe("al telefono", () => {
  for (const rotta of ["/", "/direzione", "/moodboard", "/inesistente", "/?essenziale"]) {
    test(`invito su ${rotta}, niente tool`, async ({ page }) => {
      await page.goto(rotta)
      await expect(invito(page)).toBeVisible()
      await expect(parolaInput(page)).toHaveCount(0)
      await expect(page.getByRole("button", { name: "Copia il link" })).toBeVisible()
    })
  }

  test("invito pulito per axe, anche a 320 px; il link si copia", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await page.goto("/")
    await pulita(page)
    await page.getByRole("button", { name: "Copia il link" }).click()
    await expect(page.getByRole("status")).toContainText("Link copiato")
    await page.setViewportSize({ width: 320, height: 568 })
    await pulita(page)
  })

  test("link valido: vista in sola lettura, axe pulita", async ({ page }) => {
    await page.goto(link(tavola()))
    await expect(page.getByRole("heading", { level: 1, name: "calma, Salvia" })).toBeVisible()
    const gruppo = page.getByRole("group", { name: "Moodboard: 5 immagini e 5 colori" })
    await expect(gruppo.getByRole("img", { name: /^Immagine \d/ })).toHaveCount(5)
    await expect(gruppo.getByRole("img", { name: /^Colore \d/ })).toHaveCount(5)
    await expect(page.getByRole("button", { name: /^(Immagine|Colore) \d|Scarica|Cambia|Blocca/ })).toHaveCount(0)
    await expect(page.getByRole("listitem").filter({ hasText: "#976848" })).toContainText("Tono 1")
    await fotoCaricate(page, ".tavola img")
    await pulita(page)
    await page.setViewportSize({ width: 320, height: 568 })
    await pulita(page)
  })

  test("link con foto Unsplash: crediti con i collegamenti", async ({ page, context }) => {
    await context.route("https://images.unsplash.com/**", (r) => r.fulfill({
      path: "public/foto/89107158.webp", contentType: "image/webp", headers: { "Access-Control-Allow-Origin": "*" },
    }))
    const immagini = [1, 2, 3, 4, 5].map((i) => ({ tipo: "unsplash", foto: foto(`f${i}`), bloccato: false }))
    await page.goto(link(tavola({ immagini, unsplash: { desc: "d", query: "q", perche: "Perché sì.", riserva: [] } })))
    const crediti = page.getByRole("region", { name: "Crediti" })
    await expect(crediti.getByRole("listitem")).toHaveCount(5)
    await expect(crediti.getByRole("link", { name: "Autore f1" })).toHaveAttribute("href", "https://unsplash.com/@f1")
    await expect(page.getByText("Perché sì.")).toBeVisible()
    await pulita(page)
  })

  for (const [caso, indirizzo] of [
    ["troncato", link(tavola()).slice(0, 60)],
    ["vuoto", "/moodboard?m="],
    ["con foto fuori catalogo", link(tavola({ immagini: [0, 1, 2, 3, 999999].map((n) => ({ tipo: "foto", n, bloccato: false })) }))],
  ]) {
    test(`link ${caso}: messaggio chiaro`, async ({ page }) => {
      await page.goto(indirizzo)
      await expect(page.getByRole("heading", { level: 1, name: "Moodboard non trovata" })).toBeVisible()
      await expect(page.getByText(/incompleto o rovinato/)).toBeVisible()
      await pulita(page)
    })
  }

  test("la sessione salvata resta intatta", async ({ page }) => {
    // una sessione rovinata o vecchia non deve essere né letta né riscritta
    const prima = JSON.stringify({ parola: "lavoro", altro: [1, 2, 3] })
    await page.goto("/")
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [CHIAVE_SESSIONE, prima])
    for (const indirizzo of ["/direzione", "/moodboard", link(tavola())]) {
      await page.goto(indirizzo)
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      await page.waitForTimeout(400)
      expect(await page.evaluate((k) => localStorage.getItem(k), CHIAVE_SESSIONE)).toBe(prima)
    }
    expect(await page.evaluate(() => localStorage.length)).toBe(1)
  })
})

test.describe("computer ingrandito (mouse, 320 px)", () => {
  test.use({ isMobile: false, hasTouch: false, viewport: { width: 320, height: 640 } })
  test("resta sul tool", async ({ page }) => {
    await page.goto("/")
    await expect(parolaInput(page)).toBeVisible()
    await expect(invito(page)).toHaveCount(0)
  })
})
