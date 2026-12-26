import { readdirSync } from "node:fs"
import AxeBuilder from "@axe-core/playwright"
import { test as base, type BrowserContext, type Page } from "@playwright/test"
import type { DirezioneAI, FotoUnsplash, RichiestaMoodboard } from "../src/lib/direzioni/tipi-api"
import { API, cerca, creaMoodboard, dimensioniPNG, expect, fotoCaricate, parolaInput, scarica, scegliDirezione, test } from "./aiuti"

const FILE = readdirSync("public/foto").filter((f) => f.endsWith(".webp")).sort().slice(0, 40)

const foto = (id: string): FotoUnsplash => ({
  id,
  url: `https://images.unsplash.com/${id}?w=1080`,
  urlPiccola: `https://images.unsplash.com/${id}?w=400`,
  alt: `Fotografia ${id}`,
  colore: "#7A6358",
  autore: `Autore ${id}`,
  linkAutore: `https://unsplash.com/@${id}?utm_source=moodset&utm_medium=referral`,
  linkFoto: `https://unsplash.com/photos/${id}?utm_source=moodset&utm_medium=referral`,
  downloadLocation: `https://api.unsplash.com/photos/${id}/download`,
})

const direzione = (id: string, nome: string): DirezioneAI => ({
  nome, desc: "Luce radente e colori polverosi.", query: "warm ceramic interiors",
  font: "Playfair Display", perche: "I colori polverosi riprendono la luce delle fotografie.",
  palette: [
    { hex: "#976848", nome: "Terra" }, { hex: "#C09266", nome: "Sabbia" },
    { hex: "#F5E9DA", nome: "Avorio" }, { hex: "#311C22", nome: "Vinaccia" },
    { hex: "#576854", nome: "Salvia" },
  ],
  foto: Array.from({ length: 5 }, (_, i) => foto(`${id}-${i + 1}`)),
  riserva: [foto(`${id}-6`), foto(`${id}-7`)],
})

const tre = (prefisso: string, nomi = ["Luce d'ambra", "Città vuota", "Carte vissute"]) =>
  nomi.map((n, i) => direzione(`${prefisso}-${i}`, n))

async function immagini(context: BrowserContext) {
  await context.route("https://images.unsplash.com/**", (r) => {
    const nome = new URL(r.request().url()).pathname.slice(1)
    const n = [...nome].reduce((s, c) => s + c.charCodeAt(0), 0) % FILE.length
    return r.fulfill({ path: `public/foto/${FILE[n]}`, contentType: "image/webp", headers: { "Access-Control-Allow-Origin": "*" } })
  })
}

/** AI finta: la prima ricerca è la GET, «Altre 3» e «Affina» sono POST. Restituisce le richieste ricevute. */
async function ai(page: Page) {
  const richieste: (RichiestaMoodboard & { metodo: string })[] = []
  await page.route(API, (r) => {
    const metodo = r.request().method()
    const dati: RichiestaMoodboard =
      metodo === "GET" ? { parola: new URL(r.request().url()).searchParams.get("parola")! } : r.request().postDataJSON()
    richieste.push({ ...dati, metodo })
    const direzioni = dati.affina
      ? [direzione("affinata", "Sera quieta")]
      : tre(`g${dati.giro ?? 0}`, dati.giro ? ["Cortile aperto", "Pietra chiara", "Ombre sottili"] : undefined)
    return r.fulfill({ json: { fonte: "ai", parola: dati.parola, direzioni } })
  })
  return richieste
}

const scheda = (page: Page, nome: string) => page.getByRole("tab", { name: nome }).click()
const pezzo = (page: Page, i: number) => page.getByRole("button", { name: new RegExp(`^Immagine ${i}:`) })
async function cambia(page: Page, i: number) {
  await pezzo(page, i).click()
  await page.getByRole("button", { name: "Cambia", exact: true }).click()
}

for (const parola of ["malinconia di novembre", "cyberpunk", "nonna"]) {
  test(`Unsplash propone tre direzioni per «${parola}»`, async ({ page, context }) => {
    await immagini(context)
    const richieste = await ai(page)
    await cerca(page, parola)
    expect(richieste).toEqual([{ parola, metodo: "GET" }])
    await expect(page.getByRole("radio")).toHaveCount(3)
    await expect(page.getByRole("radio", { name: "Luce d'ambra" })).toBeVisible()
    await fotoCaricate(page, "fieldset img")
    await expect(page.getByText(/foto di riserva/i)).toHaveCount(0)
  })
}

test("la prima ricerca è una GET con la parola normalizzata, per la memoria di Vercel", async ({ page, context }) => {
  await immagini(context)
  const richieste = await ai(page)
  await cerca(page, "  Nostalgia   di   CASA ")
  expect(richieste[0]).toEqual({ parola: "nostalgia di casa", metodo: "GET" })
})

test("«Usa il catalogo» compare dopo 6 secondi e porta alle direzioni di riserva", async ({ page }) => {
  // l'AI non risponde: la richiesta resta aperta finché la pagina la annulla
  await page.route(API, () => {})
  await page.goto("/")
  await parolaInput(page).fill("nostalgia")
  await page.getByRole("button", { name: "Cerca" }).click()
  await expect(page.getByRole("button", { name: "Usa il catalogo" })).toHaveCount(0)
  await page.getByRole("button", { name: "Usa il catalogo" }).click({ timeout: 9_000 })
  await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeFocused()
  await expect(page.getByText("Foto di riserva dal catalogo Wikimedia.")).toBeVisible()
})

test("Altre 3, cambio foto, affinamento, PNG e tavola condivisa", async ({ page, context, browser }) => {
  await immagini(context)
  const richieste = await ai(page)
  const tracciate: string[] = []
  await page.route("**/api/scarica", (r) => {
    tracciate.push(r.request().postDataJSON().downloadLocation)
    return r.fulfill({ status: 204 })
  })

  await cerca(page, "malinconia di novembre")
  await page.getByRole("button", { name: "Altre 3" }).click()
  await expect(page.getByRole("radio", { name: "Cortile aperto" })).toBeVisible()
  expect(richieste[1]).toMatchObject({ metodo: "POST", giro: 1, giaViste: ["Luce d'ambra", "Città vuota", "Carte vissute"] })
  await scegliDirezione(page)
  await creaMoodboard(page)
  await expect(page.getByRole("heading", { name: "Perché questa moodboard" })).toBeVisible()
  await cambia(page, 1)
  await expect(page.getByRole("button", { name: "Immagine 1: Fotografia g1-0-6" })).toBeVisible()
  expect(richieste).toHaveLength(2)
  await page.getByLabel("Affina con una frase").fill("più caldo, meno urbano")
  await page.getByRole("button", { name: "Affina", exact: true }).click()
  await expect(page.getByText("Moodboard affinata: Sera quieta.")).toBeVisible()
  expect(richieste[2]).toMatchObject({
    metodo: "POST",
    affina: "più caldo, meno urbano",
    precedente: { nome: "Cortile aperto", foto: [{ id: "g1-0-6" }, ...direzione("g1-0", "").foto.slice(1)] },
  })
  await cambia(page, 2)
  await expect(page.getByRole("link", { name: "Autore affinata-6" }).first()).toHaveAttribute("href", foto("affinata-6").linkAutore)

  const disegnate: string[] = []
  await page.exposeFunction("registraCredito", (credito: string) => disegnate.push(credito))
  await page.evaluate(() => {
    const originale = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (testo, x, y, maxWidth) {
      if (testo.startsWith("Foto di ")) void (window as unknown as {
        registraCredito: (credito: string) => Promise<void>
      }).registraCredito(testo)
      originale.call(this, testo, x, y, maxWidth)
    }
  })
  const { w, h } = await dimensioniPNG(await scarica(page))
  expect([w, h]).toEqual([1920, 1080])
  await expect.poll(() => disegnate).toContain("Foto di Autore affinata-6 su Unsplash")
  await expect.poll(() => [...tracciate].sort()).toEqual([1, 3, 4, 5, 6].map((i) => foto(`affinata-${i}`).downloadLocation))

  await scheda(page, "Esporta")
  await page.getByRole("button", { name: "Salva e condividi" }).click()
  const link = await page.getByLabel("Link alla moodboard salvata").inputValue()
  expect(link).toMatch(/\/moodboard\?m=[\w-]+$/)
  const altro = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  try {
    await immagini(altro)
    const condivisa = await altro.newPage()
    await condivisa.goto(link)
    await expect(condivisa.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeVisible()
    await expect(condivisa.getByRole("button", { name: "Immagine 2: Fotografia affinata-6" })).toBeVisible()
    await condivisa.reload()
    await expect(condivisa.getByRole("button", { name: "Immagine 2: Fotografia affinata-6" })).toBeVisible()
  } finally {
    await altro.close()
  }

  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  await page.getByRole("button", { name: "Nuova parola" }).click()
  await page.getByRole("link", { name: "malinconia di novembre, Sera quieta", exact: true }).click()
  await cambia(page, 2)
  await expect(page.getByRole("button", { name: "Immagine 2: Fotografia affinata-7" })).toBeVisible()
})

test("Affina: richiesta vuota o fallita spiegata, la tavola non cambia", async ({ page, context }) => {
  await immagini(context)
  await ai(page)
  await cerca(page, "nonna")
  await scegliDirezione(page)
  await creaMoodboard(page)
  await page.getByRole("button", { name: "Affina", exact: true }).click()
  await expect(page.getByRole("alert").filter({ hasText: "Scrivi come vuoi cambiare la moodboard." })).toBeVisible()
  await page.route(API, (r) => r.fulfill({ json: { errore: "errore-a-monte" } }))
  await page.getByLabel("Affina con una frase").fill("più freddo")
  await page.getByRole("button", { name: "Affina", exact: true }).click()
  await expect(page.getByRole("alert").filter({ hasText: "Non riesco ad affinare la moodboard." })).toBeVisible()
  await expect(page.getByRole("button", { name: "Immagine 1: Fotografia g0-0-1" })).toBeVisible()
  await expect(page.getByLabel("Affina con una frase")).toHaveValue("più freddo")
  await expect(page.getByRole("button", { name: "Annulla" })).toHaveAttribute("aria-disabled", "true")
})

// senza la sorveglianza: il 503 è voluto
base("API indisponibile: Wikimedia e avviso visibile", async ({ page }) => {
  await page.route(API, (r) => r.fulfill({ status: 503, json: { errore: "errore-a-monte" } }))
  await cerca(page, "nostalgia")
  await expect(page.getByText("Foto di riserva dal catalogo Wikimedia.")).toBeVisible()
  await scegliDirezione(page)
  await creaMoodboard(page)
  await expect(page.getByText("Foto di riserva dal catalogo Wikimedia.")).toBeVisible()
  await fotoCaricate(page, ".tavola img")
})
