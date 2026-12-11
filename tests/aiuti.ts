import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { expect, test as base, type Download, type Page } from "@playwright/test"

/**
 * `test` con un controllo in più, valido per ogni prova: nessun errore in console,
 * nessuna eccezione nella pagina, nessuna richiesta fallita o con risposta 4xx/5xx.
 */
export const test = base.extend<{ _sorveglianza: void }>({
  _sorveglianza: [
    async ({ page }, usa) => {
      const problemi: string[] = []
      page.on("console", (m) => {
        if (m.type() === "error") problemi.push(`console: ${m.text()}`)
      })
      page.on("pageerror", (e) => problemi.push(`eccezione: ${e.message}`))
      page.on("requestfailed", (r) => {
        // ERR_ABORTED: la richiesta è stata annullata da una navigazione o dalla chiusura della pagina, non è un guasto
        const motivo = r.failure()?.errorText ?? ""
        if (!/ERR_ABORTED|cancelled|NS_BINDING_ABORTED/.test(motivo)) problemi.push(`richiesta fallita: ${r.url()} ${motivo}`)
      })
      page.on("response", (r) => {
        if (r.status() >= 400) problemi.push(`risposta ${r.status()}: ${r.url()}`)
      })
      await usa()
      expect(problemi, "errori in console o richieste fallite").toEqual([])
    },
    { auto: true },
  ],
})
export { expect }

export const parolaInput = (page: Page) => page.getByLabel("Parola o emozione")
export const creaBtn = (page: Page) => page.getByRole("button", { name: /Crea moodboard/ })
export const scaricaBtn = (page: Page) => page.getByRole("button", { name: /Scarica PNG/ })

/** Scrive la parola e preme Cerca; aspetta la schermata Direzione. */
export async function cerca(page: Page, parola: string) {
  await page.goto("/")
  await parolaInput(page).fill(parola)
  await page.getByRole("button", { name: "Cerca" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeVisible()
}

/** Vero se tutte le immagini della pagina sono caricate (naturalWidth > 0). */
export async function fotoCaricate(page: Page, selettore: string) {
  await expect
    .poll(
      () =>
        page.$$eval(selettore, (imgs) =>
          (imgs as HTMLImageElement[]).map((i) => (i.complete ? i.naturalWidth : 0)),
        ),
      { message: "foto caricate" },
    )
    .not.toContain(0)
}

export async function scegliDirezione(page: Page, i = 0) {
  // come farebbe una persona: si clicca la scheda, non il radio nascosto
  await page.locator("fieldset label").nth(i).click()
  await expect(page.getByRole("radio").nth(i)).toBeChecked()
}

export async function creaMoodboard(page: Page) {
  await creaBtn(page).click()
  await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeVisible()
}

/** Percorso completo fino alla tavola. */
export async function finoAllaTavola(page: Page, parola: string, dir = 0) {
  await cerca(page, parola)
  await scegliDirezione(page, dir)
  await creaMoodboard(page)
}

export async function scarica(page: Page): Promise<Download> {
  const [d] = await Promise.all([page.waitForEvent("download"), scaricaBtn(page).click()])
  return d
}

/** Dimensioni lette dall'intestazione IHDR di un PNG. */
export async function dimensioniPNG(d: Download) {
  const buf = readFileSync((await d.path()) as string)
  expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a")
  expect(buf.subarray(12, 16).toString("ascii")).toBe("IHDR")
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), buf }
}

export const impronta = (buf: Buffer) => createHash("sha256").update(buf).digest("hex")

/** Preme Tab finché il bersaglio non ha il focus (massimo `max` volte). */
export async function tabFinoA(page: Page, bersaglio: ReturnType<Page["locator"]>, max = 40) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab")
    if (await bersaglio.evaluate((el) => el === document.activeElement).catch(() => false)) return
  }
  throw new Error("Il focus non è arrivato all'elemento con Tab")
}
