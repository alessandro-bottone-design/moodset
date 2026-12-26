import { readdirSync } from "node:fs"
import type { Page } from "@playwright/test"
import type { FotoUnsplash } from "../src/lib/direzioni/tipi-api"
import { API, cerca, creaMoodboard, dimensioniPNG, expect, finoAllaTavola, scarica, scaricaBtn, scegliDirezione, test } from "./aiuti"

const FILE = readdirSync("public/foto").filter((f) => f.endsWith(".webp")).sort().slice(0, 15)

/** AI e foto Unsplash finte: tre direzioni, cinque foto ciascuna. */
async function unsplashFinto(page: Page) {
  const foto = (id: string): FotoUnsplash => ({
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
  const direzioni = [0, 1, 2].map((d) => ({
    nome: `Direzione ${d}`, desc: "Luce radente.", query: "warm interiors", font: "Archivo", perche: "Perché sì.",
    palette: ["#976848", "#C09266", "#F5E9DA", "#311C22", "#576854"].map((hex) => ({ hex, nome: "Terra" })),
    foto: [1, 2, 3, 4, 5].map((i) => foto(`d${d}-${i}`)),
    riserva: [],
  }))
  await page.route(API, (r) => r.fulfill({ json: { fonte: "ai", parola: "calma", direzioni } }))
  await page.route("https://images.unsplash.com/**", (r) => {
    const i = Number(new URL(r.request().url()).pathname.slice(-1))
    return r.fulfill({ path: `public/foto/${FILE[i]}`, contentType: "image/webp", headers: { "Access-Control-Allow-Origin": "*" } })
  })
  const tracce: { loc: string; metodo: string }[] = []
  await page.route("**/api/scarica", (r) => {
    tracce.push({ loc: r.request().postDataJSON().downloadLocation, metodo: r.request().method() })
    return r.fulfill({ status: 204 })
  })
  return tracce
}

const aperte = async (page: Page, n: number) => {
  await page.getByRole("tab", { name: "Composizione" }).click()
  await expect(page.getByText(`Aperte ${n} di 4.`)).toBeVisible()
}

test.describe("download e quiz", () => {
  test("una foto non arriva: messaggio, nessuno sblocco, Riprova scarica il PNG", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    // risposta 200 ma illeggibile: l'errore è solo quello dell'immagine, non di rete
    let guasta = true
    await page.route("**/foto/*.webp", (r) =>
      guasta ? r.fulfill({ contentType: "image/webp", body: "non è una foto" }) : r.continue(),
    )
    const scaricati: string[] = []
    page.on("download", (d) => scaricati.push(d.suggestedFilename()))
    await scaricaBtn(page).click()
    const esito = page.getByRole("status").filter({ hasText: "Non riesco a creare l'immagine" })
    await expect(esito).toBeVisible()
    expect(scaricati).toEqual([])
    await aperte(page, 1)
    // senza rete buona, Riprova fallisce di nuovo senza rompere nulla
    await page.getByRole("button", { name: "Riprova" }).click()
    await expect(esito).toBeVisible()
    guasta = false
    const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Riprova" }).click()])
    expect(d.suggestedFilename()).toBe("moodboard-nostalgia.png")
    const { w, h } = await dimensioniPNG(d)
    expect({ w, h }).toEqual({ w: 1920, h: 1080 })
    await expect(esito).toHaveCount(0)
    await aperte(page, 2)
  })

  test("doppio clic su Scarica PNG: un file solo", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    const scaricati: string[] = []
    page.on("download", (d) => scaricati.push(d.suggestedFilename()))
    await scaricaBtn(page).dblclick()
    await expect(page.getByRole("status").filter({ hasText: "Scaricata: moodboard-nostalgia.png" })).toBeVisible()
    await page.waitForTimeout(1500)
    expect(scaricati).toEqual(["moodboard-nostalgia.png"])
    await aperte(page, 2)
  })

  test("Unsplash: ogni foto segnalata una volta sola per visita, e solo quando il PNG riesce", async ({ page }) => {
    const tracce = await unsplashFinto(page)
    await cerca(page, "calma")
    await scegliDirezione(page, 1)
    await creaMoodboard(page)
    expect(tracce, "nessuna traccia prima di scaricare").toEqual([])
    let guasta = true
    await page.route("https://images.unsplash.com/d1-3*", (r) =>
      guasta ? r.fulfill({ contentType: "image/webp", body: "x", headers: { "Access-Control-Allow-Origin": "*" } }) : r.fallback(),
    )
    // il PNG chiede una larghezza diversa da quella a schermo: è un altro indirizzo
    await scaricaBtn(page).click()
    await expect(page.getByRole("button", { name: "Riprova" })).toBeVisible()
    expect(tracce, "nessuna traccia se il PNG non esce").toEqual([])
    guasta = false
    await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Riprova" }).click()])
    const attese = [1, 2, 3, 4, 5].map((i) => `https://api.unsplash.com/photos/d1-${i}/download`)
    await expect.poll(() => tracce.map((t) => t.loc).sort()).toEqual(attese)
    expect(tracce.every((t) => t.metodo === "POST")).toBe(true)

    // le stesse foto una seconda volta: nessuna nuova segnalazione
    await scarica(page)
    await expect(page.getByRole("status").filter({ hasText: "Scaricata:" })).toBeVisible()
    await page.waitForTimeout(500)
    expect(tracce).toHaveLength(5)

    // un'altra direzione: si segnalano solo le sue foto
    await page.getByRole("button", { name: "Cambia direzione" }).click()
    await scegliDirezione(page, 2)
    await creaMoodboard(page)
    await scarica(page)
    await expect.poll(() => tracce.map((t) => t.loc).sort()).toEqual(
      [...attese, ...attese.map((a) => a.replace("d1-", "d2-"))],
    )
  })

  test("foto del catalogo: nessuna traccia Unsplash", async ({ page }) => {
    let chiamate = 0
    await page.route("**/api/scarica", (r) => {
      chiamate++
      return r.fulfill({ status: 204 })
    })
    await finoAllaTavola(page, "nostalgia")
    await scarica(page)
    await page.waitForTimeout(500)
    expect(chiamate).toBe(0)
  })

  test("quiz: 3 domande con spiegazione, chiusura e focus restituito", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await page.getByRole("tab", { name: "Composizione" }).click()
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
