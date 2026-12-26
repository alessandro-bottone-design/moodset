import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import type { Page } from "@playwright/test"
import type { IdComposizione } from "../src/lib/tavola/composizioni"
import type { FontTitolo } from "../src/lib/tavola/font"
import type { ImmagineTavola, Tavola } from "../src/lib/tavola/tavola"
import { expect, finoAllaTavola, impronta, scarica, test } from "./aiuti"

const COMPOSIZIONI: [IdComposizione, string][] = [
  ["griglia", "Griglia"], ["diagonale", "Diagonale"], ["cuneo", "Cuneo"], ["fascia", "Fascia"],
]

// una composizione chiusa porta nel nome anche il motivo: «Diagonale Si apre al prossimo PNG»
const bottone = (page: Page, nome: string) =>
  /^(Griglia|Diagonale|Cuneo|Fascia)$/.test(nome)
    ? page.getByRole("button", { name: new RegExp(`^${nome}( Si apre .*)?$`) })
    : page.getByRole("button", { name: nome, exact: true })
const scheda = (page: Page) => page.getByRole("tab", { name: "Composizione" }).click()
const contatore = (page: Page, n: number) => expect(page.getByText(`Aperte ${n} di 4.`)).toBeVisible()

test.describe("sblocco delle composizioni", () => {
  test.beforeEach(async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    await scheda(page)
  })

  test("una aperta al 1°, 2° e 3° PNG diverso; lo stesso PNG due volte non conta", async ({ page }) => {
    const chiusa = (nome: string) => expect(bottone(page, nome)).toHaveAttribute("aria-disabled", "true")
    const libera = (nome: string) => expect(bottone(page, nome)).not.toHaveAttribute("aria-disabled", "true")
    await contatore(page, 1)
    await libera("Griglia")
    for (const n of ["Diagonale", "Cuneo", "Fascia"]) await chiusa(n)

    const uno = await scarica(page)
    await contatore(page, 2)
    await libera("Diagonale")
    await chiusa("Cuneo")
    await expect(page.getByRole("status").filter({ hasText: "Si è aperta la composizione Diagonale." })).toBeVisible()

    const bis = await scarica(page)
    await expect(page.getByRole("status").filter({ hasText: "Scaricata:" })).toBeVisible()
    await expect(bottone(page, "Scarica PNG").first()).toHaveAttribute("aria-disabled", "false")
    await contatore(page, 2)
    await chiusa("Cuneo")
    expect(impronta(readFileSync((await bis.path())!))).toBe(impronta(readFileSync((await uno.path())!)))

    await bottone(page, "Diagonale").click()
    await scarica(page)
    await contatore(page, 3)
    await libera("Cuneo")
    await chiusa("Fascia")

    await bottone(page, "Cuneo").click()
    await scarica(page)
    await contatore(page, 4)
    await libera("Fascia")
    await bottone(page, "Fascia").click()
    await scarica(page)
    await expect(page.getByRole("status").filter({ hasText: "Scaricata:" })).not.toContainText("Si è aperta")

    // tornare a un PNG già scaricato e bloccare un pezzo (non si vede nel file) non conta
    await page.waitForTimeout(400)
    await page.reload()
    await scheda(page)
    await contatore(page, 4)
  })

  test("«Prova» dal messaggio di sblocco applica la composizione appena aperta", async ({ page }) => {
    await scarica(page)
    await bottone(page, "Prova Diagonale").click()
    await expect(bottone(page, "Diagonale")).toHaveAttribute("aria-pressed", "true")
    await expect(bottone(page, "Scarica PNG").first()).toBeFocused()
  })

  test("le chiuse si raggiungono da tastiera, dicono perché e non si scelgono", async ({ page }) => {
    for (const [nome, motivo] of [["Diagonale", "Si apre al prossimo PNG"], ["Cuneo", "Si apre tra 2 PNG"], ["Fascia", "Si apre tra 3 PNG"]]) {
      const b = bottone(page, nome)
      await b.focus()
      await expect(b).toBeFocused()
      await expect(b).toHaveAccessibleName(`${nome} ${motivo}`)
      for (const tasto of ["Enter", "Space"]) {
        await page.keyboard.press(tasto)
        await expect(page.getByRole("status").filter({ hasText: `${nome} è chiusa. ${motivo}.` })).toBeVisible()
        await expect(b).toBeFocused()
        await expect(b).toHaveAttribute("aria-pressed", "false")
      }
    }
    await expect(bottone(page, "Griglia")).toHaveAttribute("aria-pressed", "true")
    await expect(bottone(page, "Annulla")).toHaveAttribute("aria-disabled", "true")
  })
})

/* ---- Schermo e PNG ---- */

const PAROLE = { breve: "a", lunga: "precipitevolissimevolmente sovrumanità x" }
const PALETTE = [
  { hex: "#976848", nome: "Terra" }, { hex: "#C09266", nome: "Sabbia" }, { hex: "#F5E9DA", nome: "Avorio" },
  { hex: "#311C22", nome: "Vinaccia" }, { hex: "#576854", nome: "Verde salvia polveroso chiarissimo" },
]
const FILE = readdirSync("public/foto").filter((f) => f.endsWith(".webp")).sort()

const IMMAGINI: Record<string, (i: number) => ImmagineTavola> = {
  catalogo: (i) => ({ tipo: "foto", n: i * 37 + 5, bloccato: false }),
  disegni: (i) => ({ tipo: "disegno", s: i, giro: i, bloccato: false }),
  unsplash: (i) => ({
    tipo: "unsplash", bloccato: false,
    foto: {
      id: `u-${i}`, url: `https://images.unsplash.com/u-${i}?w=1080`, urlPiccola: `https://images.unsplash.com/u-${i}?w=400`,
      alt: `Fotografia ${i}`, colore: "#7A6358",
      autore: i === 4 ? "Bartolomeo Massimiliano Della Rovere di Montefeltro e Castiglione" : `Autore ${i}`,
      linkAutore: "https://unsplash.com/@a", linkFoto: "https://unsplash.com/photos/a",
      downloadLocation: `https://api.unsplash.com/photos/u-${i}/download`,
    },
  }),
}

/** Confronto a blocchi di 40 px: quanti pixel differiscono e il blocco peggiore. */
const confronta = (page: Page, a: Buffer, b: Buffer) =>
  page.evaluate(async ([a, b]) => {
    const leggi = async (dati: string) => {
      const im = new Image()
      im.src = "data:image/png;base64," + dati
      await im.decode()
      const c = Object.assign(document.createElement("canvas"), { width: 1920, height: 1080 })
      const x = c.getContext("2d", { willReadFrequently: true })!
      x.drawImage(im, 0, 0)
      return { x, w: im.width, h: im.height, d: x.getImageData(0, 0, 1920, 1080).data }
    }
    const [p, q] = [await leggi(a), await leggi(b)]
    const blocchi = new Float64Array(48 * 27)
    let diversi = 0
    const mappa = p.x.createImageData(1920, 1080)
    for (let k = 0, n = 0; k < p.d.length; k += 4, n++) {
      const d = (Math.abs(p.d[k] - q.d[k]) + Math.abs(p.d[k + 1] - q.d[k + 1]) + Math.abs(p.d[k + 2] - q.d[k + 2])) / 3
      if (d > 48) diversi++
      blocchi[Math.floor(n / 1920 / 40) * 48 + Math.floor((n % 1920) / 40)] += d / 1600
      mappa.data.set(d > 48 ? [255, 0, 255, 255] : [p.d[k], p.d[k + 1], p.d[k + 2], 255], k)
    }
    p.x.putImageData(mappa, 0, 0)
    const peggiore = Math.max(...blocchi)
    const i = blocchi.indexOf(peggiore)
    return {
      misure: [p.w, p.h, q.w, q.h], diversi: diversi / (1920 * 1080), peggiore,
      dove: [(i % 48) * 40, Math.floor(i / 48) * 40], mappa: p.x.canvas.toDataURL("image/png").split(",")[1],
    }
  }, [a.toString("base64"), b.toString("base64")])

test.describe("schermo e PNG coincidono", () => {
  // lo schermo si fotografa fermo, a 1920 px, senza selezione né lucchetti
  test.use({ contextOptions: { reducedMotion: "reduce" }, viewport: { width: 2336, height: 700 } })

  const CASI: { comp: IdComposizione; parola: string; tipo: string; font: FontTitolo }[] = []
  const FONT: FontTitolo[] = ["Archivo", "Oswald", "Playfair Display", "Space Mono"]
  COMPOSIZIONI.forEach(([comp], c) => {
    Object.entries(PAROLE).forEach(([, parola], p) => {
      Object.keys(IMMAGINI).forEach((tipo, t) => CASI.push({ comp, parola, tipo, font: FONT[(c + p + t) % 4] }))
    })
  })

  for (const { comp, parola, tipo, font } of CASI) {
    test(`${comp}, parola di ${parola.length}, ${tipo}, ${font}`, async ({ page }, info) => {
      await page.route("https://images.unsplash.com/**", (r) => {
        const i = Number(new URL(r.request().url()).pathname.slice(-1))
        return r.fulfill({ path: `public/foto/${FILE[i * 41]}`, contentType: "image/webp", headers: { "Access-Control-Allow-Origin": "*" } })
      })
      await page.route("**/api/scarica", (r) => r.fulfill({ status: 204 }))
      const tavola: Tavola = {
        chiave: "confronto", parola, dir: "Luce d'ambra", composizione: comp, font,
        colori: PALETTE.map((c) => ({ ...c, bloccato: false, giri: 0 })),
        immagini: [0, 1, 2, 3, 4].map(IMMAGINI[tipo]),
      }
      await page.goto("/moodboard?m=" + Buffer.from(JSON.stringify({ versione: 2, tavola })).toString("base64url"))
      const t = page.locator(".tavola")
      await expect(t).toBeVisible()
      const largo = (await t.boundingBox())!.width
      await page.setViewportSize({ width: Math.round(2336 + 1920 - largo), height: 700 })
      await expect.poll(async () => Math.round((await t.boundingBox())!.width)).toBe(1920)
      await page.evaluate(() => document.fonts.ready)
      await expect.poll(() => t.locator("img").evaluateAll((im) =>
        (im as HTMLImageElement[]).every((i) => i.complete && i.naturalWidth > 0))).toBe(true)
      await page.waitForTimeout(600)
      const schermo = await t.screenshot({
        scale: "css",
        style: ".sel-accento, .sel-carta, .fuoco-nero, .fuoco-carta, .lucchetto, [role=status] { display: none !important } #scarica { visibility: hidden !important }",
      })
      const png = readFileSync((await (await scarica(page)).path())!)
      const r = await confronta(page, schermo, png)
      for (const [nome, corpo] of [["schermo", schermo], ["png", png], ["differenze", Buffer.from(r.mappa, "base64")]] as const) {
        writeFileSync(info.outputPath(`${nome}.png`), corpo)
      }
      info.annotations.push({ type: "scarto", description: `${(r.diversi * 100).toFixed(2)}% pixel, blocco ${r.peggiore.toFixed(1)} in ${r.dove}` })
      console.log(`SCARTO ${comp} ${parola.length} ${tipo}: ${(r.diversi * 100).toFixed(2)}% blocco ${r.peggiore.toFixed(1)} @${r.dove}`)
      expect(r.misure).toEqual([1920, 1080, 1920, 1080])
      expect(r.diversi, "quota di pixel molto diversi").toBeLessThan(0.015)
      expect(r.peggiore, `blocco 40×40 peggiore, in ${r.dove}`).toBeLessThan(45)
    })
  }
})
