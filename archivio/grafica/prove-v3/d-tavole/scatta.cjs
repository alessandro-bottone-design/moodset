/* Salva un PNG 1920x1080 per ogni tavola. Uso: node scatta.cjs [cartella-prove-limite] */
const path = require("node:path")
const { chromium } = require(path.resolve(__dirname, "../../../../node_modules/playwright"))
const fs = require("node:fs")
;(async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] })
  const p = await b.newPage({ viewport: { width: 1984, height: 1200 } })
  p.on("pageerror", (e) => console.log("errore", e.message))
  for (const [pagina, dir] of [["tavole.html", __dirname], ["prove-limite.html", process.argv[2]]]) {
    if (!dir) continue
    await p.goto("file://" + path.join(__dirname, pagina))
    await p.waitForSelector("body[data-pronto]")
    for (const [id, dati] of await p.$$eval("canvas", (cs) => cs.map((c) => [c.id, c.toDataURL()])))
      fs.writeFileSync(path.join(dir, id + ".png"), Buffer.from(dati.split(",")[1], "base64"))
  }
  await b.close()
})()
