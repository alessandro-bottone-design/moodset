import type { Page } from "@playwright/test"
import { cerca, creaMoodboard, expect, finoAllaTavola, scaricaBtn, scegliDirezione, test } from "./aiuti"

const SPAZIATURA = "* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }"
const messaggio = (page: Page) => page.locator(".esito > div")

/** Il centro dell'elemento si può toccare: niente gli sta sopra. */
const scoperto = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const r = el.getBoundingClientRect()
    const sopra = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return !!sopra && (el.contains(sopra) || sopra.contains(el))
  })

for (const [w, h] of [[1024, 768], [1180, 820], [1280, 720], [1440, 900]]) {
  for (const largo of [false, true]) {
    test(`home con moodboard in corso a ${w}×${h}${largo ? ", testo spaziato" : ""}: niente tagliato`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h })
      await finoAllaTavola(page, "lusso")
      await page.goto("/")
      await expect(page.getByRole("link", { name: /^Riprendi/ })).toBeVisible()
      if (largo) await page.addStyleTag({ content: SPAZIATURA })
      const misure = await page.evaluate(() => {
        const piede = document.querySelector(".home-piede")!.getBoundingClientRect()
        const h1 = document.querySelector("h1")!
        const r = h1.getBoundingClientRect()
        const giu = Math.max(...[...document.querySelectorAll(".home-piede :is(h1, p, button, a, input)")].map((e) => e.getBoundingClientRect().bottom))
        return { sopra: r.top - piede.top, righe: Math.round(r.height / parseFloat(getComputedStyle(h1).lineHeight)), sotto: piede.bottom - giu, destra: h1.parentElement!.getBoundingClientRect().right - r.left - h1.scrollWidth }
      })
      expect(misure.sopra).toBeGreaterThanOrEqual(0)
      expect(misure.righe).toBe(1)
      expect(misure.sotto).toBeGreaterThanOrEqual(0)
      expect(misure.destra).toBeGreaterThanOrEqual(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    })
  }
}

for (const [w, h] of [[1366, 650], [1440, 700], [1024, 600]]) {
  test(`editor a ${w}×${h}: il messaggio non copre «Affina» in fondo alla pagina`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await finoAllaTavola(page, "calma")
    await page.getByRole("button", { name: "Blocca", exact: true }).click()
    await expect(messaggio(page)).toBeVisible()
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    expect(await scoperto(page, 'form:has(button:text-is("Affina")) input')).toBe(true)
  })
}

test("editor a 320×256: con il messaggio aperto il Tab non finisce mai sotto; Esc lo chiude", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Tab in Safari segue le impostazioni di macOS")
  await page.setViewportSize({ width: 320, height: 256 })
  await finoAllaTavola(page, "calma")
  await Promise.all([page.waitForEvent("download"), scaricaBtn(page).click()])
  await expect(messaggio(page)).toBeVisible()
  await page.locator("h1").focus()
  const coperti: string[] = []
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab")
    const nome = await page.evaluate(() => {
      const el = document.activeElement!
      const barra = document.querySelector(".esito")!
      if (el === document.body || barra.contains(el)) return ""
      return el.getBoundingClientRect().top >= barra.getBoundingClientRect().top ? (el.getAttribute("aria-label") ?? el.textContent ?? "?") : ""
    })
    if (nome) coperti.push(nome)
  }
  expect(coperti).toEqual([])
  await page.keyboard.press("Escape")
  await expect(messaggio(page)).toHaveCount(0)
})

test("contrasto elevato: scheda attiva e campioni di colore restano riconoscibili", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "solo Chromium emula forced-colors")
  await page.emulateMedia({ forcedColors: "active" })
  await finoAllaTavola(page, "calma")
  await page.getByRole("tab", { name: "Esporta" }).click()
  const fondo = (sel: string) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).backgroundColor)
  expect(await fondo('[role="tab"][aria-selected="true"]')).not.toBe(await fondo('[role="tab"][aria-selected="false"]'))
  const campioni = await page.locator('[role="tabpanel"] li span[aria-hidden="true"]').evaluateAll((e) => e.map((x) => getComputedStyle(x).backgroundColor))
  expect(new Set(campioni).size).toBeGreaterThan(1)
})

test("direzione con testo spaziato: la parola resta intera nell'intestazione", async ({ page }) => {
  await cerca(page, "nostalgia")
  await page.addStyleTag({ content: SPAZIATURA })
  const m = await page.locator("#parola2").evaluate((el) => {
    const s = el.querySelector("[title]")!
    return { taglio: s.scrollWidth - s.clientWidth, sopra: el.getBoundingClientRect().top - el.parentElement!.getBoundingClientRect().top }
  })
  expect(m.taglio).toBeLessThanOrEqual(0)
  expect(m.sopra).toBeGreaterThanOrEqual(0)
})

test("messaggio lungo a 1024×768: resta tutto dentro lo schermo", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await cerca(page, "precipitevolissimevolmente malinconici x")
  await scegliDirezione(page)
  await creaMoodboard(page)
  await Promise.all([page.waitForEvent("download"), scaricaBtn(page).click()])
  await expect(messaggio(page)).toBeVisible()
  expect(await messaggio(page).evaluate((e) => innerHeight - e.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0)
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0)
})
