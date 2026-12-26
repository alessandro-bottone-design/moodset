import AxeBuilder from "@axe-core/playwright"
import type { Locator, Page } from "@playwright/test"
import { test, expect, cerca, creaBtn, creaMoodboard, dimensioniPNG, finoAllaTavola, parolaInput, scarica, scaricaBtn, scegliDirezione, tabFinoA } from "./aiuti"

const ETICHETTE = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

async function senzaViolazioni(page: Page, dove = "") {
  // le entrate dei blocchi durano al massimo ~0,8 s: axe misura il contrasto a opacità piena
  await page.waitForTimeout(900)
  const r = await new AxeBuilder({ page }).withTags(ETICHETTE).analyze()
  // soft: una violazione non nasconde gli stati che vengono dopo
  expect.soft(
    r.violations
      .map((v) => ({
        ...v,
        // eccezione «controllo equivalente» di 2.5.8: i pezzi piccoli della tavola si raggiungono anche con
        // «Pezzo precedente/successivo» (la loro misura è controllata in editor.spec.ts)
        nodes: v.id === "target-size" ? v.nodes.filter((n) => !/pezzo|label\^?="(Colore|Immagine) /.test(n.target.join(" "))) : v.nodes,
      }))
      .filter((v) => v.nodes.length)
      .map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(" | ")})`),
    dove,
  ).toEqual([])
}

// una composizione chiusa porta nel nome anche il motivo: «Diagonale Si apre al prossimo PNG»
const bottone = (page: Page, nome: string) =>
  /^(Griglia|Diagonale|Cuneo|Fascia)$/.test(nome)
    ? page.getByRole("button", { name: new RegExp(`^${nome}( Si apre .*)?$`) })
    : page.getByRole("button", { name: nome, exact: true })
const pezzo = (page: Page, nome: RegExp) => page.locator(".tavola").getByRole("button", { name: nome })
const messaggio = (page: Page, testo: string | RegExp) => page.getByRole("status").filter({ hasText: testo })

/** Il focus è su qualcosa di visibile, non è caduto sul body. */
async function focusNonPerso(page: Page, dopo: string) {
  await expect
    .poll(() => page.evaluate(() => {
      const a = document.activeElement
      return !!a && a !== document.body && a.getClientRects().length > 0
    }), { message: `focus perso dopo ${dopo}` })
    .toBe(true)
}

/** Porta il focus con Tab (o Maiusc+Tab, se è già passato) e preme Invio. */
async function premi(page: Page, bersaglio: Locator, tasto = "Enter") {
  await tabFinoA(page, bersaglio, 70)
  await page.keyboard.press(tasto)
}

async function apriScheda(page: Page, nome: "Pezzo" | "Composizione" | "Esporta") {
  const schede = page.getByRole("tab")
  await tabFinoA(page, page.locator('[role="tab"][aria-selected="true"]'), 70)
  for (let i = 0; i < 3; i++) {
    if ((await schede.filter({ hasText: nome }).getAttribute("aria-selected")) === "true") return
    const prima = await page.locator('[role="tab"][aria-selected="true"]').textContent()
    await page.keyboard.press("ArrowRight")
    // Radix sposta il focus un attimo dopo il tasto: si aspetta prima di premerne un altro
    await expect(page.locator('[role="tab"][aria-selected="true"]')).not.toHaveText(prima!)
    await expect(page.locator('[role="tab"][aria-selected="true"]')).toBeFocused()
  }
  await expect(page.getByRole("tab", { name: nome })).toHaveAttribute("aria-selected", "true")
}

test.describe("tastiera e focus", () => {
  // In Safari/WebKit su macOS Tab salta link e pulsanti salvo l'opzione «Tab evidenzia ogni elemento»: serve Alt+Tab
  test.skip(({ browserName }) => browserName === "webkit", "Tab in Safari segue le impostazioni di macOS")

  test("percorso completo solo da tastiera fino al PNG, focus sull'h1, titolo aggiornato", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveTitle("Moodset: Parola")
    await page.keyboard.press("Tab")
    await expect(page.getByRole("link", { name: "Vai al contenuto" })).toBeFocused()

    await tabFinoA(page, parolaInput(page))
    await page.keyboard.type("calma")
    await page.keyboard.press("Enter")

    await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeFocused()
    await expect(page).toHaveTitle("Moodset: Direzione")

    // senza scelta, Crea moodboard dà errore e porta il focus sulla direzione
    await premi(page, creaBtn(page))
    await expect(page.getByRole("alert").filter({ hasText: "Prima scegli una direzione" })).toBeVisible()
    await expect(page.locator('input[name="direzione"]').first()).toBeFocused()
    await page.keyboard.press("Space")
    await expect(page.getByRole("radio").first()).toBeChecked()
    await premi(page, creaBtn(page))

    await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeFocused()
    await expect(page).toHaveTitle("Moodset: Moodboard")

    // seleziona un colore, lo blocca
    const col2 = pezzo(page, /^Colore 2:/)
    await premi(page, col2)
    await expect(col2).toHaveAttribute("aria-pressed", "true")
    await premi(page, bottone(page, "Blocca"))
    await expect(pezzo(page, /^Colore 2:.*, bloccato$/)).toBeVisible()
    await expect(bottone(page, "Sblocca")).toBeFocused()

    const [d] = await Promise.all([page.waitForEvent("download"), premi(page, scaricaBtn(page))])
    expect((await dimensioniPNG(d)).w).toBe(1920)
    await focusNonPerso(page, "Scarica PNG")

    await premi(page, bottone(page, "Cambia direzione"))
    await expect(page.getByRole("heading", { level: 1, name: "Scegli la direzione" })).toBeFocused()
    await premi(page, creaBtn(page))
    await expect(page.getByRole("heading", { level: 1, name: "La tua moodboard" })).toBeFocused()
    await premi(page, bottone(page, "Nuova parola"))
    await expect(parolaInput(page)).toBeFocused()
    await expect(parolaInput(page)).toHaveValue("")
  })

  test("focus mai perso: Cambia, Annulla, Ripeti, Rimescola, messaggi, composizione", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    await premi(page, pezzo(page, /^Immagine 2:/))
    for (const nome of ["Cambia", "Blocca"]) {
      await premi(page, bottone(page, nome))
      await focusNonPerso(page, nome)
    }
    await expect(bottone(page, "Sblocca")).toBeFocused()
    await page.keyboard.press("Enter")
    for (const nome of ["Annulla", "Ripeti", "Rimescola"]) {
      await premi(page, bottone(page, nome))
      await expect(bottone(page, nome)).toBeFocused()
    }
    // Annulla fino in fondo: il pulsante si spegne ma tiene il focus
    await tabFinoA(page, bottone(page, "Annulla"), 70)
    for (let i = 0; i < 6; i++) await page.keyboard.press("Enter")
    await expect(bottone(page, "Annulla")).toHaveAttribute("aria-disabled", "true")
    await expect(bottone(page, "Annulla")).toBeFocused()

    await premi(page, bottone(page, "Chiudi il messaggio"))
    await expect(bottone(page, "Chiudi il messaggio")).toHaveCount(0)
    await expect(scaricaBtn(page)).toBeFocused()

    await page.keyboard.press("Enter")
    await premi(page, bottone(page, "Prova Diagonale"))
    await expect(scaricaBtn(page)).toBeFocused()

    await apriScheda(page, "Composizione")
    await premi(page, bottone(page, "Griglia"))
    await expect(bottone(page, "Griglia")).toBeFocused()
    await expect(bottone(page, "Griglia")).toHaveAttribute("aria-pressed", "true")
    // font con le frecce
    await tabFinoA(page, page.getByRole("radio", { name: "Archivo" }))
    await page.keyboard.press("ArrowRight")
    await expect(page.getByRole("radio", { name: "Oswald" })).toBeFocused()
    await page.keyboard.press("Space")
    await expect(page.getByRole("radio", { name: "Oswald" })).toBeChecked()
    await premi(page, bottone(page, "Inizia la sfida"))
    await page.keyboard.press("Escape")
    await expect(bottone(page, "Inizia la sfida")).toBeFocused()
  })

  test("Pezzo precedente e successivo da tastiera: il focus resta sul pulsante", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    await tabFinoA(page, bottone(page, "Pezzo successivo"), 70)
    for (let i = 0; i < 11; i++) {
      await page.keyboard.press("Enter")
      await expect(bottone(page, "Pezzo successivo")).toBeFocused()
    }
    await expect(page.getByRole("heading", { level: 2, name: "Immagine 2 di 5" })).toBeVisible()
  })

  test("Carica una foto da tastiera: il focus resta sul pulsante, anche con file sbagliato", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    await premi(page, pezzo(page, /^Immagine 1:/))
    await tabFinoA(page, bottone(page, "Carica una foto"), 70)
    const [scelta] = await Promise.all([page.waitForEvent("filechooser"), page.keyboard.press("Enter")])
    await scelta.setFiles({ name: "note.txt", mimeType: "text/plain", buffer: Buffer.from("ciao") })
    await expect(page.getByRole("alert").filter({ hasText: "scegli una foto" })).toBeVisible()
    await expect(bottone(page, "Carica una foto")).toBeFocused()
  })

  test("Riprova dal messaggio di errore non perde il focus", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    let guasta = true
    await page.route("**/foto/*.webp", (r) => (guasta ? r.fulfill({ contentType: "image/webp", body: "x" }) : r.continue()))
    await premi(page, scaricaBtn(page))
    await expect(messaggio(page, "Non riesco a creare l'immagine")).toBeVisible()
    await focusNonPerso(page, "download fallito")
    guasta = false
    const [d] = await Promise.all([page.waitForEvent("download"), premi(page, bottone(page, "Riprova"))])
    expect(d.suggestedFilename()).toBe("moodboard-nostalgia.png")
    await focusNonPerso(page, "Riprova")
  })

  test("annullare da scorciatoia toglie il link: il focus non va perso", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    await premi(page, pezzo(page, /^Immagine 1:/))
    await premi(page, bottone(page, "Cambia"))
    await apriScheda(page, "Esporta")
    await premi(page, bottone(page, "Salva e condividi"))
    await tabFinoA(page, bottone(page, "Copia link"), 70)
    await page.keyboard.press("Control+z")
    await expect(messaggio(page, "Modifica annullata.")).toBeVisible()
    await focusNonPerso(page, "Ctrl+Z con il focus su «Copia link»")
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

  test("nell'editor ogni comando raggiunto con Tab ha un contorno visibile", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    const senza: string[] = []
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab")
      const r = await page.evaluate(() => {
        const a = document.activeElement as HTMLElement
        if (a === document.body) return null
        // i pezzi della tavola hanno il contorno disegnato dall'SVG, per via del ritaglio
        const segno = a.matches(".pezzo") ? a.querySelector(".segni .fuoco-nero") : null
        const s = getComputedStyle(segno ?? a)
        const ok = segno ? s.display !== "none" : s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2
        return ok ? null : a.outerHTML.slice(0, 120)
      })
      if (r) senza.push(r)
    }
    expect(senza).toEqual([])
  })
})

test.describe("accessibilità automatica (axe, WCAG 2.2 AA)", () => {
  test("schermata 1: parola, anche con errore", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await senzaViolazioni(page, "home")
    await page.getByRole("button", { name: "Cerca" }).click()
    await expect(page.getByRole("alert").filter({ hasText: "Scrivi una parola" })).toBeVisible()
    await senzaViolazioni(page, "home con errore")
  })

  test("schermata 2: direzione (foto e illustrazioni, anche con errore)", async ({ page }) => {
    for (const parola of ["nostalgia", "zorbo"]) {
      await cerca(page, parola)
      await senzaViolazioni(page, parola)
      await creaBtn(page).click()
      await expect(page.getByRole("alert").filter({ hasText: "Prima scegli" })).toBeVisible()
      await senzaViolazioni(page, `${parola} con errore`)
    }
  })

  test("editor: ogni scheda, errori, pezzo bloccato", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    await senzaViolazioni(page, "scheda Pezzo, immagine")
    await bottone(page, "Blocca").click()
    await senzaViolazioni(page, "immagine bloccata")
    const [scelta] = await Promise.all([page.waitForEvent("filechooser"), pezzo(page, /^Immagine 2:/).click().then(() => bottone(page, "Carica una foto").click())])
    await scelta.setFiles({ name: "note.txt", mimeType: "text/plain", buffer: Buffer.from("ciao") })
    await expect(page.getByRole("alert").filter({ hasText: "scegli una foto" })).toBeVisible()
    await senzaViolazioni(page, "errore del file")
    await pezzo(page, /^Colore 1:/).click()
    await senzaViolazioni(page, "scheda Pezzo, colore")
    await page.getByLabel("Codice").fill("zz")
    await page.getByLabel("Codice").press("Enter")
    await senzaViolazioni(page, "codice non valido")
    await page.getByRole("button", { name: "Affina", exact: true }).click()
    await senzaViolazioni(page, "Affina vuoto")
    await page.getByRole("tab", { name: "Composizione" }).click()
    await bottone(page, "Cuneo").focus()
    await page.keyboard.press("Enter")
    await expect(messaggio(page, "Cuneo è chiusa")).toBeVisible()
    await senzaViolazioni(page, "scheda Composizione con messaggio")
    await page.getByRole("tab", { name: "Esporta" }).click()
    await senzaViolazioni(page, "scheda Esporta")
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("vietato")) })
    await bottone(page, "Copia CSS").click()
    await expect(page.getByLabel("Testo da copiare")).toBeVisible()
    await bottone(page, "Salva e condividi").click()
    await expect(page.getByLabel("Link alla moodboard salvata")).toBeVisible()
    await senzaViolazioni(page, "Esporta con link e testo da copiare")
  })

  test("editor: messaggi di esito, sblocco ed errore di download", async ({ page }) => {
    await finoAllaTavola(page, "nostalgia")
    await scarica(page)
    await expect(bottone(page, "Prova Diagonale")).toBeVisible()
    await senzaViolazioni(page, "esito con sblocco")
    await bottone(page, "Prova Diagonale").click()
    await senzaViolazioni(page, "composizione Diagonale")
    await page.route("**/foto/*.webp", (r) => r.fulfill({ contentType: "image/webp", body: "x" }))
    await pezzo(page, /^Immagine 1:/).click()
    await bottone(page, "Cambia").click()
    await scaricaBtn(page).click()
    await expect(bottone(page, "Riprova")).toBeVisible()
    await senzaViolazioni(page, "errore di download")
  })

  for (const [w, h] of [[1280, 720], [320, 640]]) {
    test(`editor a ${w}×${h}, messaggio aperto`, async ({ page }) => {
      await finoAllaTavola(page, "nostalgia")
      await page.setViewportSize({ width: w, height: h })
      await bottone(page, "Rimescola").click()
      for (const nome of ["Pezzo", "Composizione", "Esporta"]) {
        await page.getByRole("tab", { name: nome }).click()
        await senzaViolazioni(page, nome)
      }
    })
  }

  test("dialog del quiz (domanda, avviso, spiegazione, fine)", async ({ page }) => {
    await finoAllaTavola(page, "calma")
    await page.getByRole("tab", { name: "Composizione" }).click()
    await page.getByRole("button", { name: "Inizia la sfida" }).click()
    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()
    await senzaViolazioni(page, "domanda")
    await dialog.getByRole("button", { name: "Conferma" }).click()
    await senzaViolazioni(page, "avviso")
    await dialog.getByRole("radio").first().click()
    await dialog.getByRole("button", { name: "Conferma" }).click()
    await expect(dialog.locator("#spiega")).toBeVisible()
    await senzaViolazioni(page, "spiegazione")
    for (let i = 0; i < 3; i++) {
      if (i > 0) {
        await dialog.getByRole("radio").first().click()
        await dialog.getByRole("button", { name: "Conferma" }).click()
      }
      await dialog.getByRole("button", { name: "Avanti" }).click()
    }
    await expect(dialog.getByRole("heading", { name: "Sfida completata" })).toBeVisible()
    await senzaViolazioni(page, "fine")
  })

  test("home con moodboard salvate e il loro dialogo; avviso di link rovinato", async ({ page }) => {
    for (const parola of ["calma", "energia", "nostalgia", "lusso"]) {
      await cerca(page, parola)
      await scegliDirezione(page)
      await creaMoodboard(page)
      await page.getByRole("tab", { name: "Esporta" }).click()
      await bottone(page, "Salva e condividi").click()
    }
    await bottone(page, "Nuova parola").click()
    await expect(bottone(page, "Tutte (4)")).toBeVisible()
    await senzaViolazioni(page, "home con salvate")
    await bottone(page, "Tutte (4)").focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("dialog")).toBeVisible()
    await senzaViolazioni(page, "dialogo delle salvate")
    await page.keyboard.press("Escape")
    await expect(bottone(page, "Tutte (4)")).toBeFocused()
    await bottone(page, "Tutte (4)").press("Enter")
    await page.getByRole("dialog").getByRole("button", { name: "Chiudi" }).press("Enter")
    await expect(bottone(page, "Tutte (4)")).toBeFocused()
    await page.goto("/moodboard?m=rotto")
    await expect(page.getByRole("alert")).toBeVisible()
    await senzaViolazioni(page, "link rovinato")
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
