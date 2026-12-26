/* Disegna le tavole su canvas 1920x1080 leggendo solo i dati incorporati nella pagina. */
const G = JSON.parse(document.getElementById("geometrie").textContent)
const TAVOLE = JSON.parse(document.getElementById("tavole").textContent)
const archivo = (peso, corpo) => `${peso} ${corpo}px Archivo, sans-serif`

function traccia(x, f) {
  x.beginPath()
  if (f.tipo === "cerchio") x.arc(f.cx, f.cy, f.r, 0, 2 * Math.PI)
  else f.punti.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)))
  x.closePath()
}

/* Va a capo per parole; con "spezza" divide anche le parole più larghe del riquadro. */
function righe(x, testo, w, spezza) {
  const out = []
  let riga = ""
  for (let parola of testo.split(/\s+/)) {
    const prova = riga ? riga + " " + parola : parola
    if (x.measureText(prova).width <= w) { riga = prova; continue }
    if (riga) out.push(riga)
    while (spezza && x.measureText(parola).width > w && parola.length > 1) {
      let k = parola.length - 1
      while (k > 1 && x.measureText(parola.slice(0, k)).width > w) k--
      out.push(parola.slice(0, k))
      parola = parola.slice(k)
    }
    riga = parola
  }
  if (riga) out.push(riga)
  return out
}

/* Due righe di larghezza il più possibile uguale (per il titolo della Fascia). */
function bilanciate(x, testo) {
  const p = testo.split(" ")
  let meglio = [testo], minimo = Infinity
  for (let i = 1; i < p.length; i++) {
    const r = [p.slice(0, i).join(" "), p.slice(i).join(" ")]
    const larga = Math.max(...r.map((s) => x.measureText(s).width))
    if (larga < minimo) { minimo = larga; meglio = r }
  }
  return meglio
}

/* Corpo più grande che entra in larghezza, altezza e numero di righe. */
function adatta(x, testo, t, font, lh, dividi = righe) {
  for (let corpo = t.corpoMax; ; corpo -= 2) {
    const ultimo = corpo <= t.corpoMin
    x.font = `700 ${corpo}px "${font}"`
    const r = ultimo ? righe(x, testo, t.w, true) : dividi(x, testo, t.w)
    const m = r.map((s) => x.measureText(s))
    const su = m[0].actualBoundingBoxAscent
    const alt = su + m[m.length - 1].actualBoundingBoxDescent + (r.length - 1) * corpo * lh
    const larga = m.some((v) => v.width > t.w)
    if (ultimo || (!larga && r.length <= t.righe && alt <= t.h)) return { corpo, r: r.slice(0, t.righe), su, alt }
  }
}

function titolo(x, d, t) {
  const f = G.font[d.font]
  let testo = `${d.parola}, ${d.nome}`
  if (f.maiuscolo) testo = testo.toLocaleUpperCase("it")
  // "pieno": una riga grande finché si può, altrimenti due righe bilanciate
  const pieno = t.allinea === "pieno"
  let a = pieno ? adatta(x, testo, { ...t, righe: 1, corpoMin: 140 }, d.font, f.interlinea) : null
  if (!a || x.measureText(a.r[0]).width > t.w || a.r.join(" ") !== testo) a = adatta(x, testo, t, d.font, f.interlinea, pieno ? bilanciate : righe)
  x.font = `700 ${a.corpo}px "${d.font}"`
  const y = t.ancora === "centro" ? t.y + (t.h - a.alt) / 2 : t.y
  a.r.forEach((riga, i) => x.fillText(riga, t.x, y + a.su + i * a.corpo * f.interlinea))
}

function tronca(x, s, w) {
  if (x.measureText(s).width <= w) return s
  while (s.length > 1 && x.measureText(s + "…").width > w) s = s.slice(0, -1)
  return s + "…"
}

function disegna(canvas, d, foto) {
  const g = G.composizioni[d.composizione]
  const x = canvas.getContext("2d")
  x.fillStyle = G.fondo
  x.fillRect(0, 0, ...G.base)
  g.foto.forEach((f, i) => {
    const [px, py, w, h] = f.riquadro, im = foto[i]
    const s = Math.max(w / im.width, h / im.height)
    x.save()
    traccia(x, f)
    x.clip()
    x.drawImage(im, (im.width - w / s) / 2, (im.height - h / s) / 2, w / s, h / s, px, py, w, h)
    x.restore()
  })
  x.textBaseline = "alphabetic"
  g.colori.forEach((c, i) => {
    const { hex, nome } = d.colori[i], { x: tx, y, w, allinea } = c.testo
    x.fillStyle = hex
    traccia(x, c.forma)
    x.fill()
    x.fillStyle = G.testo
    x.textAlign = allinea
    x.font = archivo(700, G.etichetta.codice)
    x.fillText(hex.toUpperCase(), tx, y + 18, w)
    x.font = archivo(400, G.etichetta.nome)
    righe(x, nome, w).slice(0, 2).forEach((r, k) => x.fillText(r, tx, y + 18 + (k + 1) * G.etichetta.interlinea, w))
  })
  x.fillStyle = G.testo
  x.textAlign = "left"
  titolo(x, d, g.titolo)
  const c = g.crediti
  x.textAlign = c.allinea
  x.font = archivo(400, c.corpo)
  d.foto.forEach((f, i) => x.fillText(tronca(x, `Foto di ${f.autore} su Unsplash`, c.w), c.x, c.y + 18 + i * c.passo))
  x.textAlign = g.firma.allinea
  x.font = archivo(700, g.firma.corpo)
  x.fillText("Moodset", g.firma.x, g.firma.y)
}

const carica = (src) => new Promise((ok, ko) => {
  const im = new Image()
  im.onload = () => ok(im)
  im.onerror = () => ko(new Error(src))
  im.src = src
})

async function avvia() {
  await Promise.all(['700 40px "Playfair Display"', '700 40px "Oswald"', '700 40px "Space Mono"', "700 20px Archivo", "400 20px Archivo"].map((f) => document.fonts.load(f, "aàèìòù")))
  for (const d of TAVOLE) {
    const fig = document.createElement("figure")
    const cap = document.createElement("figcaption")
    cap.textContent = `${d.composizione[0].toUpperCase() + d.composizione.slice(1)}: ${d.parola}, ${d.nome}`
    const c = document.createElement("canvas")
    ;[c.width, c.height] = G.base
    c.id = d.file
    c.setAttribute("role", "img")
    c.setAttribute("aria-label", `Moodboard ${d.parola}, ${d.nome}. ${d.foto.map((f) => f.alt).join(". ")}`)
    fig.append(cap, c)
    document.querySelector("main").append(fig)
    disegna(c, d, await Promise.all(d.foto.map((f) => carica(f.src))))
  }
  document.body.dataset.pronto = "1"
}
avvia()
