import { readFileSync } from "node:fs"
import type { BrowserContext, Locator, Page } from "@playwright/test"
import type { FotoUnsplash } from "../src/lib/direzioni/tipi-api"
import { API, cerca, creaMoodboard, expect, finoAllaTavola, scarica, scegliDirezione, test } from "./aiuti"

const scheda = (page: Page, nome: "Pezzo" | "Composizione" | "Esporta") => page.getByRole("tab", { name: nome }).click()
const immagine = (page: Page, i: number) => page.locator(".tavola").getByRole("button", { name: new RegExp(`^Immagine ${i}:`) })
const colore = (page: Page, i: number) => page.locator(".tavola").getByRole("button", { name: new RegExp(`^Colore ${i}:`) })
const annulla = (page: Page) => page.getByRole("button", { name: "Annulla" })
const ripeti = (page: Page) => page.getByRole("button", { name: "Ripeti" })
// una composizione chiusa porta nel nome anche il motivo: «Diagonale Si apre al prossimo PNG»
const bottone = (page: Page, nome: string) =>
  /^(Griglia|Diagonale|Cuneo|Fascia)$/.test(nome)
    ? page.getByRole("button", { name: new RegExp(`^${nome}( Si apre .*)?$`) })
    : page.getByRole("button", { name: nome, exact: true })
const spento = (b: Locator) => expect(b).toHaveAttribute("aria-disabled", "true")
const acceso = (b: Locator) => expect(b).toHaveAttribute("aria-disabled", "false")
const nomi = (page: Page) => page.locator(".tavola .pezzo").evaluateAll((p) => p.map((x) => x.getAttribute("aria-label")!))

/** Ciò che si vede sulla tavola: pezzi, posizione, contenuto e testi col loro font. */
const foglio = (page: Page) =>
  page.locator(".tavola").evaluate((t) => ({
    pezzi: [...t.querySelectorAll<HTMLElement>(".pezzo")].map((p) => [
      p.getAttribute("aria-label"), p.style.left, p.style.top,
      p.querySelector("img")?.getAttribute("src") ?? p.querySelector(":scope > svg:not(.segni)")?.innerHTML ?? "",
    ].join("|")),
    testi: [...t.querySelectorAll(".testi text")].map((x) => `${x.textContent}|${x.getAttribute("font-family")}|${x.getAttribute("x")}`),
  }))

/** Esegue la modifica, annulla, ripete: la tavola deve tornare identica nei due versi. */
async function annullabile(page: Page, cosa: string, modifica: () => Promise<unknown>) {
  const prima = await foglio(page)
  await modifica()
  await expect.poll(() => foglio(page), { message: `${cosa}: la tavola cambia` }).not.toEqual(prima)
  const dopo = await foglio(page)
  await annulla(page).click()
  await expect.poll(() => foglio(page), { message: `${cosa}: annulla` }).toEqual(prima)
  await ripeti(page).click()
  await expect.poll(() => foglio(page), { message: `${cosa}: ripeti` }).toEqual(dopo)
}

/** Un file immagine vero: metà sinistra di un colore, metà destra di un altro. */
async function png(page: Page, a: string, b: string) {
  const base64 = await page.evaluate(([a, b]) => {
    const c = Object.assign(document.createElement("canvas"), { width: 600, height: 400 })
    const x = c.getContext("2d")!
    x.fillStyle = a
    x.fillRect(0, 0, 300, 400)
    x.fillStyle = b
    x.fillRect(300, 0, 300, 400)
    return c.toDataURL("image/png").split(",")[1]
  }, [a, b])
  return { name: "mia-foto.png", mimeType: "image/png", buffer: Buffer.from(base64, "base64") }
}

async function carica(page: Page, file: Parameters<Page["setInputFiles"]>[1]) {
  const [scelta] = await Promise.all([page.waitForEvent("filechooser"), bottone(page, "Carica una foto").click()])
  await scelta.setFiles(file as never)
}

/** Colore dei pixel di un PNG (dato come buffer) nei punti richiesti. */
const pixel = (page: Page, buf: Buffer, punti: [number, number][]) =>
  page.evaluate(async ([dati, punti]) => {
    const im = new Image()
    im.src = "data:image/png;base64," + dati
    await im.decode()
    const c = Object.assign(document.createElement("canvas"), { width: im.width, height: im.height })
    const x = c.getContext("2d")!
    x.drawImage(im, 0, 0)
    return punti.map(([px, py]) => [...x.getImageData(px, py, 1, 1).data].slice(0, 3))
  }, [buf.toString("base64"), punti] as const)

const vicino = (ottenuto: number[], atteso: number[]) =>
  ottenuto.forEach((v, i) => expect(Math.abs(v - atteso[i]), `rgb(${ottenuto}) vicino a rgb(${atteso})`).toBeLessThan(12))

const datiLink = (url: string) =>
  JSON.parse(Buffer.from(new URL(url).searchParams.get("m")!, "base64url").toString("utf8")).tavola

async function salvaLink(page: Page) {
  await scheda(page, "Esporta")
  await bottone(page, "Salva e condividi").click()
  return page.getByLabel("Link alla moodboard salvata").inputValue()
}

async function altroContesto(browser: import("@playwright/test").Browser, url: string) {
  const context: BrowserContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
  const page = await context.newPage()
  await page.goto(url)
  await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeVisible()
  return { context, page }
}

test.describe("annulla e ripeti", () => {
  test.beforeEach(({ page }) => finoAllaTavola(page, "nostalgia"))

  test("dopo ogni tipo di modifica", async ({ page }) => {
    await spento(annulla(page))
    await spento(ripeti(page))

    await immagine(page, 2).click()
    await annullabile(page, "cambia immagine", () => bottone(page, "Cambia").click())
    await annullabile(page, "blocca immagine", () => bottone(page, "Blocca").click())
    await annullabile(page, "sblocca immagine", () => bottone(page, "Sblocca").click())
    const file = await png(page, "#ff0000", "#0000ff")
    await annullabile(page, "foto propria", () => carica(page, file))

    await colore(page, 1).click()
    await annullabile(page, "cambia colore", () => bottone(page, "Cambia").click())
    await annullabile(page, "colore a mano", async () => {
      await page.getByLabel("Codice").fill("#123456")
      await page.getByLabel("Codice").press("Enter")
    })
    await annullabile(page, "blocca colore", () => bottone(page, "Blocca").click())
    await annullabile(page, "rimescola", () => bottone(page, "Rimescola").click())

    await scheda(page, "Composizione")
    await annullabile(page, "font", () => page.getByRole("radio", { name: "Space Mono" }).click())
    await scarica(page)
    await annullabile(page, "composizione", () => bottone(page, "Diagonale").click())
  })

  test("una nuova modifica dopo Annulla cancella i Ripeti", async ({ page }) => {
    await immagine(page, 1).click()
    await bottone(page, "Cambia").click()
    await annulla(page).click()
    await acceso(ripeti(page))
    await immagine(page, 2).click()
    await bottone(page, "Cambia").click()
    await spento(ripeti(page))
  })

  test("Affina conserva pezzi bloccati, composizione e foto propria, e si annulla", async ({ page }) => {
    const foto = (id: number): FotoUnsplash => ({
      id: `aff-${id}`, url: `https://images.unsplash.com/aff-${id}?w=1080`, urlPiccola: `https://images.unsplash.com/aff-${id}?w=400`,
      alt: `Affinata ${id}`, colore: "#7A6358", autore: `Autore ${id}`, linkAutore: "https://unsplash.com/@a",
      linkFoto: "https://unsplash.com/photos/a", downloadLocation: `https://api.unsplash.com/photos/aff-${id}/download`,
    })
    await page.route("https://images.unsplash.com/**", (r) => r.fulfill({
      path: "public/foto/89107158.webp", contentType: "image/webp", headers: { "Access-Control-Allow-Origin": "*" },
    }))
    await page.route(API, (r) => r.fulfill({ json: { fonte: "ai", parola: "nostalgia", direzioni: [{
      nome: "Sera quieta", desc: "Luce bassa.", query: "quiet evening", font: "Oswald", perche: "Perché è più calma.",
      palette: ["#101010", "#202020", "#303030", "#404040", "#505050"].map((hex) => ({ hex, nome: "Notte" })),
      foto: [1, 2, 3, 4, 5].map(foto), riserva: [],
    }] } }))
    await scarica(page)
    await scheda(page, "Composizione")
    await bottone(page, "Diagonale").click()
    await immagine(page, 1).click()
    await bottone(page, "Blocca").click()
    await immagine(page, 3).click()
    await carica(page, await png(page, "#ff0000", "#0000ff"))
    await colore(page, 2).click()
    await bottone(page, "Blocca").click()
    const prima = await nomi(page)
    await annullabile(page, "affina", async () => {
      await page.getByLabel("Affina con una frase").fill("più calmo")
      await bottone(page, "Affina").click()
      await expect(page.getByText("Moodboard affinata: Sera quieta.")).toBeVisible()
    })
    const dopo = await nomi(page)
    for (const k of [0, 2, 6]) expect(dopo[k]).toBe(prima[k])
    expect(dopo[1]).toBe("Immagine 2: Affinata 2")
    expect(dopo[5]).toContain("#101010")
    await scheda(page, "Composizione")
    await expect(bottone(page, "Diagonale")).toHaveAttribute("aria-pressed", "true")
  })

  test("scorciatoie: Ctrl e Cmd+Z, Maiusc, Ctrl+Y; non nei campi di testo", async ({ page }) => {
    await immagine(page, 1).click()
    const prima = await nomi(page)
    await bottone(page, "Cambia").click()
    const dopo = await nomi(page)
    for (const [giu, su] of [["Control+z", "Control+Shift+z"], ["Meta+z", "Meta+Shift+z"], ["Control+z", "Control+y"]]) {
      await page.keyboard.press(giu)
      await expect.poll(() => nomi(page), { message: giu }).toEqual(prima)
      await page.keyboard.press(su)
      await expect.poll(() => nomi(page), { message: su }).toEqual(dopo)
    }
    await page.getByLabel("Affina con una frase").fill("ciao")
    await page.keyboard.press("Control+z")
    await page.keyboard.press("Meta+z")
    expect(await nomi(page)).toEqual(dopo)
    await colore(page, 1).click()
    await page.getByLabel("Codice").focus()
    await page.keyboard.press("Control+z")
    await page.keyboard.press("Meta+z")
    expect(await nomi(page)).toEqual(dopo)
    await scheda(page, "Composizione")
    await page.getByRole("button", { name: "Inizia la sfida" }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.keyboard.press("Control+z")
    await page.keyboard.press("Escape")
    expect(await nomi(page), "con un dialogo aperto la tavola non cambia").toEqual(dopo)
  })

  test("selettore colore: tutto un trascinamento è un solo passo di annulla", async ({ page }) => {
    await colore(page, 1).click()
    const selettore = page.getByLabel("Scegli il colore")
    const nome = () => colore(page, 1).getAttribute("aria-label")
    const originale = await nome()
    await selettore.click()
    await page.keyboard.press("Escape")
    for (const hex of ["#112233", "#223344", "#334455"]) await selettore.fill(hex)
    await expect(colore(page, 1)).toHaveAttribute("aria-label", /#334455/)
    await annulla(page).click()
    expect(await nome()).toBe(originale)
    await spento(annulla(page))
    await ripeti(page).click()
    // una nuova apertura del selettore è un passo a sé
    await selettore.click()
    await page.keyboard.press("Escape")
    await selettore.fill("#abcdef")
    await annulla(page).click()
    await expect(colore(page, 1)).toHaveAttribute("aria-label", /#334455/)
  })
})

test.describe("blocca, colore, foto propria", () => {
  test.beforeEach(({ page }) => finoAllaTavola(page, "nostalgia"))

  test("Rimescola non tocca i bloccati né le foto proprie, cambia il resto", async ({ page }) => {
    await immagine(page, 2).click()
    await carica(page, await png(page, "#ff0000", "#0000ff"))
    await expect(immagine(page, 2)).toHaveAttribute("aria-label", "Immagine 2: La tua foto, mia-foto.png")
    await immagine(page, 1).click()
    await bottone(page, "Blocca").click()
    await expect(immagine(page, 1)).toHaveAttribute("aria-label", /, bloccato$/)
    await expect(bottone(page, "Cambia")).toHaveAttribute("aria-disabled", "true")
    await colore(page, 3).click()
    await bottone(page, "Blocca").click()
    const prima = await nomi(page)
    await bottone(page, "Rimescola").click()
    await expect(page.getByRole("status").filter({ hasText: "Ho rimescolato" })).toBeVisible()
    const dopo = await nomi(page)
    for (const k of [0, 1, 7]) expect(dopo[k]).toBe(prima[k])
    for (const k of [2, 3, 4]) expect(dopo[k], `immagine ${k + 1} cambia`).not.toBe(prima[k])
    expect([5, 6, 8, 9].filter((k) => dopo[k] !== prima[k]).length, "i colori liberi cambiano").toBeGreaterThan(0)
  })

  test("tutto bloccato: Rimescola lo dice e non aggiunge un passo", async ({ page }) => {
    for (const p of [1, 2, 3, 4, 5]) {
      await immagine(page, p).click()
      await bottone(page, "Blocca").click()
      await colore(page, p).click()
      await bottone(page, "Blocca").click()
    }
    const prima = await nomi(page)
    await bottone(page, "Rimescola").click()
    await expect(page.getByRole("status").filter({ hasText: "Non c'è niente da rimescolare" })).toBeVisible()
    expect(await nomi(page)).toEqual(prima)
    // l'ultimo passo annullabile è l'ultimo blocco, non un Rimescola a vuoto
    await annulla(page).click()
    await expect(colore(page, 5)).not.toHaveAttribute("aria-label", /bloccato/)
  })

  test("Cambia ripetuto non esaurisce le foto", async ({ page }) => {
    await immagine(page, 3).click()
    let prima = await immagine(page, 3).getAttribute("aria-label")
    for (let k = 0; k < 12; k++) {
      await bottone(page, "Cambia").click()
      await expect(immagine(page, 3)).not.toHaveAttribute("aria-label", prima!)
      prima = await immagine(page, 3).getAttribute("aria-label")
    }
  })

  test("colore a mano: valido, non valido, contrasto", async ({ page }) => {
    await colore(page, 1).click()
    const campo = page.getByLabel("Codice")
    await campo.fill("000000")
    await campo.press("Enter")
    await expect(colore(page, 1)).toHaveAttribute("aria-label", /^Colore 1: #000000 /)
    await expect(campo).toHaveValue("#000000")
    await expect(page.getByText("Testo nero: 1,0:1, si legge male")).toBeVisible()
    await expect(page.getByText("Testo bianco: 21,0:1, si legge bene")).toBeVisible()
    for (const cattivo of ["#12", "rosso", "#GGGGGG", ""]) {
      await campo.fill(cattivo)
      await campo.press("Enter")
      await expect(page.getByRole("alert").filter({ hasText: "Scrivi il codice come" }), cattivo).toBeVisible()
      await expect(campo).toHaveAttribute("aria-invalid", "true")
      await expect(colore(page, 1)).toHaveAttribute("aria-label", /#000000/)
    }
    await campo.fill("#fff000")
    await campo.press("Enter")
    await expect(campo).toHaveAttribute("aria-invalid", "false")
    await expect(colore(page, 1)).toHaveAttribute("aria-label", /#FFF000/)
    // un colore bloccato non si modifica
    await bottone(page, "Blocca").click()
    await expect(campo).toHaveAttribute("readonly", "")
    await expect(page.getByLabel("Scegli il colore")).toBeDisabled()
  })

  test("file non valido: messaggio e tavola invariata", async ({ page }) => {
    await immagine(page, 1).click()
    const prima = await nomi(page)
    await carica(page, { name: "note.txt", mimeType: "text/plain", buffer: Buffer.from("ciao") })
    await expect(page.getByRole("alert").filter({ hasText: "scegli una foto JPEG, PNG o WebP" })).toBeVisible()
    await carica(page, { name: "rotta.jpg", mimeType: "image/jpeg", buffer: Buffer.from("non è un jpeg") })
    await expect(page.getByRole("alert").filter({ hasText: "il file sembra rovinato" })).toBeVisible()
    expect(await nomi(page)).toEqual(prima)
    await spento(annulla(page))
  })

  test("foto propria: nel PNG e dopo la ricarica sì, nel link è un campo di colore", async ({ page, browser }) => {
    await immagine(page, 1).click()
    await carica(page, await png(page, "#ff0000", "#0000ff"))
    await expect(immagine(page, 1)).toHaveAttribute("aria-label", "Immagine 1: La tua foto, mia-foto.png")
    // griglia: la prima immagine va da x=48 a 1008, y=48 a 808
    const punti: [number, number][] = [[200, 400], [850, 400]]
    const mio = readFileSync((await (await scarica(page)).path())!)
    const [sx, dx] = await pixel(page, mio, punti)
    vicino(sx, [255, 0, 0])
    vicino(dx, [0, 0, 255])

    await page.waitForTimeout(400)
    await page.reload()
    await expect(immagine(page, 1)).toHaveAttribute("aria-label", "Immagine 1: La tua foto, mia-foto.png")
    await expect(immagine(page, 1).locator("img")).toHaveAttribute("src", /^blob:/)

    await scheda(page, "Esporta")
    await expect(page.getByText("Nel link le tue foto diventano campi di colore")).toBeVisible()
    const link = await salvaLink(page)
    const t = datiLink(link)
    expect(t.immagini[0]).toEqual({ tipo: "vuota", colore: expect.stringMatching(/^#[0-9A-F]{6}$/i), bloccato: false })
    expect(JSON.stringify(t)).not.toContain("mia-foto")
    const altro = await altroContesto(browser, link)
    try {
      await expect(immagine(altro.page, 1)).toHaveAttribute("aria-label", "Immagine 1: Posto di una foto personale")
      const suo = readFileSync((await (await scarica(altro.page)).path())!)
      const [a, b] = await pixel(altro.page, suo, punti)
      expect(a).toEqual(b)
      vicino(a, [128, 0, 128])
    } finally {
      await altro.context.close()
    }
  })
})

test("Pezzo precedente e successivo passano per 5 immagini e 5 colori, in giro", async ({ page }) => {
  await finoAllaTavola(page, "nostalgia")
  const titolo = page.getByRole("tabpanel").getByRole("heading", { level: 2 }).first()
  const attesi = [
    ...[1, 2, 3, 4, 5].map((n) => `Immagine ${n} di 5`),
    ...[1, 2, 3, 4, 5].map((n) => `Colore ${n} di 5`),
  ]
  for (const [k, nome] of attesi.entries()) {
    await expect(titolo).toHaveText(nome)
    await expect(page.locator('.tavola .pezzo[aria-pressed="true"]')).toHaveCount(1)
    await expect(page.locator(".tavola .pezzo").nth(k)).toHaveAttribute("aria-pressed", "true")
    await bottone(page, "Pezzo successivo").click()
  }
  await expect(titolo).toHaveText("Immagine 1 di 5")
  await bottone(page, "Pezzo precedente").click()
  await expect(titolo).toHaveText("Colore 5 di 5")
  // scorrere i pezzi non è una modifica
  await spento(annulla(page))
  for (const nome of ["Pezzo precedente", "Pezzo successivo"]) {
    const r = (await bottone(page, nome).boundingBox())!
    expect(Math.min(r.width, r.height), nome).toBeGreaterThanOrEqual(44)
  }
})

test("Salva e condividi a 1280×720: il link appena creato è in vista", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await finoAllaTavola(page, "nostalgia")
  await salvaLink(page)
  await expect(page.getByLabel("Link alla moodboard salvata")).toBeInViewport({ ratio: 1 })
})

test.describe("esporta", () => {
  test.beforeEach(async ({ page, context, browserName }) => {
    if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"])
    // Firefox e WebKit non danno ai test il permesso di leggere gli appunti: si tiene ciò che l'app scrive
    else await page.addInitScript(() => {
      let testo = ""
      navigator.clipboard.writeText = async (t) => { testo = t }
      navigator.clipboard.readText = async () => testo
    })
    await finoAllaTavola(page, "nostalgia")
  })

  const palette = async (page: Page) =>
    (await nomi(page)).slice(5).map((n) => {
      const [, hex, nome] = /: (#[0-9A-F]{6}) (.*)$/.exec(n)!
      return { hex, nome }
    })
  const appunti = (page: Page) => page.evaluate(() => navigator.clipboard.readText())

  test("copia un codice, tutti i codici, CSS e SVG", async ({ page }) => {
    const colori = await palette(page)
    await scheda(page, "Esporta")
    await bottone(page, `Copia ${colori[1].hex} ${colori[1].nome}`).first().click()
    await expect.poll(() => appunti(page)).toBe(colori[1].hex)
    await expect(page.getByRole("status").filter({ hasText: `${colori[1].hex} copiato.` })).toBeVisible()
    await bottone(page, "Copia tutti i codici").click()
    await expect.poll(() => appunti(page)).toBe(colori.map((c) => c.hex).join(", "))
    await bottone(page, "Copia CSS").click()
    await expect.poll(() => appunti(page)).toContain(":root {")
    const css = await appunti(page)
    const righe = [...css.matchAll(/^ {2}--([a-z0-9-]+): (#[0-9A-F]{6});$/gm)]
    expect(righe.map((r) => r[2])).toEqual(colori.map((c) => c.hex))
    expect(new Set(righe.map((r) => r[1])).size, "nomi CSS senza doppioni").toBe(5)
    await bottone(page, "Copia SVG per Figma").click()
    await expect.poll(() => appunti(page)).toContain("<svg")
    const svg = await appunti(page)
    const letto = await page.evaluate((s) => {
      const d = new DOMParser().parseFromString(s, "image/svg+xml")
      return {
        errore: !!d.querySelector("parsererror"),
        fill: [...d.querySelectorAll("g > rect")].map((r) => r.getAttribute("fill")),
        testi: [...d.querySelectorAll("g > text")].map((t) => t.textContent),
      }
    }, svg)
    expect(letto).toEqual({ errore: false, fill: colori.map((c) => c.hex), testi: colori.flatMap((c) => [c.hex, c.nome]) })
  })

  test("appunti vietati: il testo è selezionato e si copia a mano", async ({ page }) => {
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("vietato")) })
    await scheda(page, "Esporta")
    await bottone(page, "Copia CSS").click()
    const campo = page.getByLabel("Testo da copiare")
    await expect(campo).toBeFocused()
    await expect(campo).toHaveValue(/:root/)
    expect(await campo.evaluate((t: HTMLTextAreaElement) => t.selectionEnd - t.selectionStart)).toBeGreaterThan(50)
  })

  test("file ASE: il binario riletto contiene i cinque colori", async ({ page }) => {
    const colori = await palette(page)
    await scheda(page, "Esporta")
    const [d] = await Promise.all([page.waitForEvent("download"), bottone(page, "Scarica ASE per Adobe").click()])
    expect(d.suggestedFilename()).toBe("moodboard-nostalgia.ase")
    const b = readFileSync((await d.path())!)
    expect(b.toString("ascii", 0, 4)).toBe("ASEF")
    expect([b.readUInt16BE(4), b.readUInt16BE(6), b.readUInt32BE(8)]).toEqual([1, 0, 5])
    let p = 12
    for (const c of colori) {
      expect(b.readUInt16BE(p)).toBe(1)
      const lunghezza = b.readUInt32BE(p + 2)
      const caratteri = b.readUInt16BE(p + 6)
      let q = p + 8
      const nome = Array.from({ length: caratteri - 1 }, (_, i) => String.fromCharCode(b.readUInt16BE(q + i * 2))).join("")
      q += caratteri * 2
      expect(b.readUInt16BE(q - 2), "nome chiuso da zero").toBe(0)
      expect(b.toString("ascii", q, q + 4)).toBe("RGB ")
      const rgb = [0, 1, 2].map((i) => Math.round(b.readFloatBE(q + 4 + i * 4) * 255))
      expect({ nome, hex: "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase() }).toEqual(c)
      expect(b.readUInt16BE(q + 16)).toBe(2)
      expect(lunghezza).toBe(q + 18 - (p + 6))
      p += 6 + lunghezza
    }
    expect(p).toBe(b.length)
  })
})

test.describe("link condiviso e sfida", () => {
  test("andata e ritorno: composizione, font, colori e blocchi restano", async ({ page, browser }) => {
    await finoAllaTavola(page, "nostalgia")
    await scarica(page)
    await scheda(page, "Composizione")
    await bottone(page, "Diagonale").click()
    await page.getByRole("radio", { name: "Playfair Display" }).click()
    await immagine(page, 4).click()
    await bottone(page, "Blocca").click()
    await colore(page, 2).click()
    await page.getByLabel("Codice").fill("#0a7f5c")
    await page.getByLabel("Codice").press("Enter")
    const attesa = await foglio(page)
    const link = await salvaLink(page)
    const altro = await altroContesto(browser, link)
    try {
      await expect.poll(() => foglio(altro.page)).toEqual(attesa)
      // chi riceve non ha scaricato nulla: la composizione resta la sua, le altre sono chiuse
      await scheda(altro.page, "Composizione")
      await expect(bottone(altro.page, "Diagonale")).toHaveAttribute("aria-pressed", "true")
      await expect(bottone(altro.page, "Diagonale")).not.toHaveAttribute("aria-disabled", "true")
      await expect(bottone(altro.page, "Cuneo")).toHaveAttribute("aria-disabled", "true")
      await expect(altro.page.getByText("Aperte 1 di 4.")).toBeVisible()
      await expect(altro.page.getByRole("button", { name: "Annulla" })).toHaveAttribute("aria-disabled", "true")
      expect((await scarica(altro.page)).suggestedFilename()).toBe("moodboard-nostalgia.png")
      // dopo una modifica, ricaricare lo stesso link non butta via il lavoro
      await immagine(altro.page, 1).click()
      await bottone(altro.page, "Cambia").click()
      const modificata = await nomi(altro.page)
      await altro.page.waitForTimeout(400)
      await altro.page.reload()
      await expect.poll(() => nomi(altro.page)).toEqual(modificata)
    } finally {
      await altro.context.close()
    }
  })

  test("link rovinato: lo dice e offre la via d'uscita", async ({ page }) => {
    await page.goto("/moodboard?m=non-e-un-link")
    await expect(page.getByRole("alert").filter({ hasText: "Il link è incompleto o rovinato" })).toBeVisible()
    await page.getByRole("link", { name: "Torna a Moodset" }).click()
    await expect(page.getByLabel("Parola o emozione")).toBeVisible()
  })

  test("la Sfida del giorno non conta per gli sblocchi", async ({ page }) => {
    await cerca(page, "nostalgia")
    await scegliDirezione(page)
    await creaMoodboard(page)
    await scheda(page, "Composizione")
    await page.getByRole("button", { name: "Inizia la sfida" }).click()
    const dialog = page.getByRole("dialog")
    for (let n = 0; n < 3; n++) {
      await dialog.getByRole("radio").first().click()
      await dialog.getByRole("button", { name: "Conferma" }).click()
      await dialog.getByRole("button", { name: "Avanti" }).click()
    }
    await dialog.getByRole("button", { name: "Chiudi" }).last().click()
    await expect(page.getByText("Aperte 1 di 4.")).toBeVisible()
    await expect(bottone(page, "Diagonale")).toHaveAttribute("aria-disabled", "true")
  })
})

test.describe("impaginazione dell'editor", () => {
  for (const [w, h] of [[1280, 720], [1440, 900], [1920, 1080], [320, 640], [320, 400], [320, 256]]) {
    test(`${w}×${h}: niente tagli né scorrimento di troppo, con nomi lunghi`, async ({ page }, info) => {
      await page.setViewportSize({ width: w, height: h })
      const colori = ["#976848", "#C09266", "#F5E9DA", "#311C22", "#576854"]
      const tavola = {
        chiave: "lunga", parola: "precipitevolissimevolmente sovrumanità x".slice(0, 40), dir: "Malinconia sottile di un pomeriggio d'inverno",
        composizione: "griglia", font: "Space Mono",
        colori: colori.map((hex) => ({ hex, nome: "Verde salvia polveroso chiarissimo di montagna", bloccato: true, giri: 0 })),
        immagini: [0, 1, 2, 3, 4].map((s) => ({ tipo: "disegno", s, giro: s, bloccato: true })),
      }
      await page.goto("/moodboard?m=" + Buffer.from(JSON.stringify({ versione: 2, tavola })).toString("base64url"))
      await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeVisible()
      for (const nome of ["Pezzo", "Composizione", "Esporta"] as const) {
        await scheda(page, nome)
        if (nome === "Pezzo") await colore(page, 1).click()
        await page.waitForTimeout(300)
        await info.attach(`${w}x${h}-${nome}`, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" })
        const misure = await page.evaluate(() => {
          const d = document.documentElement
          const fuori = [...document.querySelectorAll<HTMLElement>("button, input, [role=tab]")].filter((e) => {
            const r = e.getBoundingClientRect()
            return r.width > 1 && (r.right > d.clientWidth + 1 || r.left < -1 || (!e.matches(".pezzo") && e.scrollWidth > e.clientWidth + 1))
          }).map((e) => e.getAttribute("aria-label") || e.textContent?.trim() || e.tagName)
          return { largo: d.scrollWidth - d.clientWidth, alto: d.scrollHeight - d.clientHeight, fuori }
        })
        expect(misure.largo, `${nome}: scorrimento orizzontale`).toBeLessThanOrEqual(0)
        expect(misure.fuori, `${nome}: comandi tagliati o fuori schermo`).toEqual([])
        // con pochissima altezza il download non resta incollato in fondo a coprire la pagina
        await expect(page.locator("#scarica")).toHaveCSS("position", w >= 1280 || h < 480 ? "static" : "fixed")
        if (w >= 1280) {
          expect(misure.alto, `${nome}: la pagina non deve scorrere`).toBeLessThanOrEqual(0)
          for (const b of ["Scarica PNG", "Rimescola", "Nuova parola", "Affina"]) {
            await expect(page.getByRole("button", { name: b, exact: true }).first(), b).toBeInViewport({ ratio: 1 })
          }
        }
      }
    })
  }
})
