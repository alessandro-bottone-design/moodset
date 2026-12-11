// Controlli anti-slop su src/ e index.html. Node puro, nessuna dipendenza.
// Esce con 1 e un elenco file:riga:motivo se trova violazioni delle 4 regole:
//   1. spaziature (multipli di 8, scala 0,1,2,3,4,6,8,12)
//   2. una palette neutra, niente gradienti, ombre, glow, blur, veli
//   3. icone solo da lucide-react (strokeWidth 1.5), niente emoji né simboli-icona
//   4. Archivo 400/700, niente maiuscolo
// Eccezione motivata sulla stessa riga: `// slop-ok: motivo` (o in un commento CSS/JSX).
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"

const RADICE = join(fileURLToPath(import.meta.url), "..", "..")
const SCALA = new Set(["0", "1", "2", "3", "4", "6", "8", "12"])
const TOKEN_HEX = new Set(["src/styles/index.css", "src/lib/token.ts"])
const DATI = (f) => f.startsWith("src/data/")

function elenca(dir, out = []) {
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome)
    if (statSync(p).isDirectory()) elenca(p, out)
    else if (/\.(ts|tsx|css)$/.test(nome)) out.push(p)
  }
  return out
}

const file = [...elenca(join(RADICE, "src")), join(RADICE, "index.html")]
const errori = []
let eccezioni = 0

// Prefissi Tailwind che portano una misura di layout
const PREFISSI =
  "p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|right|bottom|left|start|end|w|h|size|min-w|min-h|max-w|max-h|basis|translate-x|translate-y|scroll-m|scroll-p|indent"
const RE_CLASSE = new RegExp(`^-?(${PREFISSI})-(.+)$`)
const NOMINALI = new Set([
  "auto", "full", "screen", "fit", "min", "max", "none", "px-NO", "dvh", "dvw", "svh", "lvh",
  "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl", "prose", "lh", "svw",
  "2xs", "3xs", "reverse",
])
const SIGLE = new Set(["PNG", "WCAG", "JPG", "JPEG", "WEBP", "HEX", "RGB", "CSS", "SVG", "URL", "UI", "UX", "ID", "OK", "HTML", "AA", "AAA", "UTF"])

// toglie le varianti (md:, hover:, [&_svg]:) fino all'ultimo ":" fuori dalle parentesi quadre
function senzaVarianti(tok) {
  let prof = 0
  let ultimo = -1
  for (let k = 0; k < tok.length; k++) {
    const c = tok[k]
    if (c === "[" || c === "(") prof++
    else if (c === "]" || c === ")") prof--
    else if (c === ":" && prof === 0) ultimo = k
  }
  return tok.slice(ultimo + 1)
}

function multiploDi8Px(n) {
  return n === 0 || Number.isInteger(n / 8)
}

// px letterali: ok se multipli di 8; 1 e 2 solo per bordi/outline
function controllaPx(riga, contesto, segnala) {
  if (/@media|@container|font|line-height|letter-spacing|text-\[|leading-|tracking-/.test(riga)) return
  const bordo = /border|outline|stroke|ring|divide/.test(riga)
  for (const m of riga.matchAll(/(-?\d+(?:\.\d+)?)(px|rem)\b/g)) {
    let n = parseFloat(m[1])
    if (m[2] === "rem") n *= 16
    n = Math.abs(n)
    if (multiploDi8Px(n)) continue
    if ((n === 1 || n === 2) && bordo) continue
    segnala(`${contesto}: ${m[0]} non è multiplo di 8 (bordi e outline solo 1 o 2 px)`)
  }
}

for (const percorso of file) {
  const f = relative(RADICE, percorso).split(sep).join("/")
  const testo = readFileSync(percorso, "utf8")
  const righe = testo.split("\n")
  const css = f.endsWith(".css")
  const jsx = f.endsWith(".tsx")
  const dato = DATI(f)
  const importaLucide = /from\s+["']lucide-react["']/.test(testo)

  righe.forEach((riga, i) => {
    const n = i + 1
    if (/slop-ok\s*:/.test(riga)) {
      eccezioni++
      return
    }
    const segnala = (motivo) => errori.push(`${f}:${n}: ${motivo}`)
    const senzaCommento = riga.replace(/\/\*.*?\*\//g, "")
    if (/^\s*(\/\/|\*|\/\*)/.test(riga)) {
      // le righe di solo commento: controlla soltanto le emoji
      if (/\p{Extended_Pictographic}/u.test(riga)) segnala("emoji Unicode")
      return
    }

    // ---------- 1. spaziatura ----------
    if (!dato && (!css || /@apply/.test(riga))) {
      for (const tok of senzaCommento.split(/[\s"'`{}]+/)) {
        if (!tok) continue
        // toglie le varianti: md:, hover:, [&_svg]: ...
        const base = senzaVarianti(tok).replace(/^!/, "").replace(/!$/, "")
        const bo = /^-?(border(?:-[xytrblse])?|outline|outline-offset|divide-[xy]|decoration|underline-offset)-(\d+)$/.exec(base)
        if (bo && !["0", "1", "2"].includes(bo[2])) segnala(`classe ${tok}: bordi, outline e offset solo 0, 1 o 2 px`)
        const m = RE_CLASSE.exec(base)
        if (!m) continue
        const [, pre, val] = m
        // niente punti: i falsi positivi (p. es. "m-1" in prosa) sono molto rari
        if (val.startsWith("[")) {
          const interno = val.slice(1, -1)
          const px = /^(-?\d+(?:\.\d+)?)(px|rem)$/.exec(interno)
          if (px) {
            let v = parseFloat(px[1])
            if (px[2] === "rem") v *= 16
            if (!multiploDi8Px(Math.abs(v))) segnala(`classe ${tok}: valore arbitrario fuori scala`)
          }
          continue
        }
        if (val.startsWith("(") || val.startsWith("--")) continue
        if (NOMINALI.has(val)) continue
        if (/^\d+\/\d+$/.test(val)) continue // frazioni percentuali: w-1/2
        if (/^(xs|sm|md|lg|xl|\d?xl)$/.test(val)) continue
        if (/^\d+(\.\d+)?$/.test(val)) {
          if (/^\d+$/.test(val) && SCALA.has(val)) continue
          segnala(`classe ${tok}: ${pre}-${val} fuori dalla scala 0,1,2,3,4,6,8,12`)
          continue
        }
        if (val === "px") segnala(`classe ${tok}: 1px non è una spaziatura`)
      }
    }
    if (css || /style=\{\{|style=\{|\.style\./.test(riga)) controllaPx(senzaCommento, "px letterale", segnala)
    if (jsx && !css && /\b(padding|margin|gap|top|left|right|bottom|width|height)\s*:\s*["'`]?\d/.test(riga)) {
      controllaPx(senzaCommento, "px letterale", segnala)
    }

    // ---------- 2. colore, gradienti, ombre ----------
    if (!dato) {
      if (/gradient/i.test(senzaCommento)) segnala("gradient")
      if (/(^|[\s"'`:])(-?)(shadow|drop-shadow|text-shadow|inset-shadow)(-(?!none\b)[\w[\]()-]+)?(?=[\s"'`:]|$)/.test(senzaCommento) && !/shadow-none/.test(senzaCommento) && !/--(shadow|drop-shadow)-\*/.test(senzaCommento)) {
        segnala("shadow")
      }
      if (/box-shadow|text-shadow|filter\s*:|backdrop-filter|drop-shadow\(/.test(senzaCommento)) segnala("box-shadow o filter")
      if (/(^|[\s"'`:])(backdrop-)?blur(-[\w[\]]+)?(?=[\s"'`]|$)|blur\(/.test(senzaCommento) && !/--blur-\*/.test(senzaCommento)) segnala("blur")
      if (/glow/i.test(senzaCommento)) segnala("glow")
      if (/(^|[\s"'`:])ring(-[\w[\]]+)?(?=[\s"'`]|$)|ring-offset/.test(senzaCommento) && jsx) segnala("ring (usa outline)")
      if (/(^|[\s"'`:])opacity-\d|[\s"'`:]opacity-\[|opacity\s*:\s*0?\.\d|opacity\s*:\s*[2-9]\d/.test(senzaCommento)) segnala("opacity (nessun velo: usa un token)")
      if (/\b(?:bg|text|border|outline|fill|stroke|ring|from|via|to|decoration|divide|placeholder|caret|accent)-(?:[a-z0-9-]+|\[[^\]]+\])\/\d+/.test(senzaCommento)) segnala("colore con trasparenza /NN")
      if (/\b(rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/.test(senzaCommento) && !TOKEN_HEX.has(f)) segnala("colore funzionale fuori dai token")
      if (/(?<![&\w/])#[0-9a-fA-F]{3,8}\b/.test(senzaCommento) && !TOKEN_HEX.has(f)) {
        if (!/href=|url\(#|id=|<a |#root/.test(senzaCommento)) segnala("hex fuori da index.css e lib/token.ts")
      }
      if (/(^|[^-\w])(bg|text|border|fill|stroke|outline|from|to|via)-(red|blue|green|yellow|orange|purple|pink|indigo|violet|cyan|teal|emerald|lime|sky|rose|amber|fuchsia|slate|gray|zinc|stone|neutral|white|black)(-\d+)?\b/.test(senzaCommento)) segnala("colore Tailwind fuori palette (usa carta/grigio/nero/accento)")
    }

    // ---------- 3. icone ed emoji ----------
    if (/\p{Extended_Pictographic}/u.test(riga)) segnala("emoji Unicode")
    if (!dato || /\.ts$/.test(f)) {
      const sim = /[✓✔✗✘✕✖✅❌→←↑↓⟶⟵↗↘★☆▸▾▶◀●○◦■□▲▼›]|[←-⇿]|[✀-➿]|[■-◿]/u.exec(riga)
      if (sim) segnala(`simbolo usato come icona "${sim[0]}" (usa lucide-react)`)
      if (/[^\w\s]·|·[^\w\s]|\s·\s|>\s*·\s*</.test(riga) && !/\/\//.test(riga.split("·")[0])) segnala('simbolo "·" come separatore (usa spazio, virgola o lucide-react)')
    }
    if (jsx && />\s*[!?*×✓]\s*<\/?/.test(riga)) segnala("simbolo testuale come icona")
    const imp = /from\s+["']([^"']+)["']/.exec(riga)
    if (imp && /icon|phosphor|tabler|feather|fontawesome|heroicons|remixicon|boxicons|ionicons|material-symbols/i.test(imp[1]) && imp[1] !== "lucide-react") {
      segnala(`import di icone da "${imp[1]}" (solo lucide-react)`)
    }
    if (/\.(svg|png)["']/.test(riga) && /import\s/.test(riga) && /icon/i.test(riga)) segnala("icona importata da file: usa lucide-react")

    // ---------- 4. tipografia ----------
    if (!dato) {
      if (/(^|[\s"'`:])uppercase(?=[\s"'`]|$)|text-transform|toUpperCase|toLocaleUpperCase|(^|[\s"'`:])capitalize(?=[\s"'`]|$)/.test(senzaCommento)) segnala("maiuscolo (uppercase / text-transform / toUpperCase)")
      if (/(^|[\s"'`:])font-(thin|extralight|light|medium|semibold|extrabold|black|\[[^\]]*\]|\([^)]*\))(?=[\s"'`]|$)/.test(senzaCommento)) segnala("peso font fuori da 400/700 (usa font-normal o font-bold)")
      const fw = /font-weight\s*:\s*([^;}]+)|fontWeight\s*[:=]\s*["'{]?\s*([\w]+)/.exec(senzaCommento)
      if (fw) {
        const v = (fw[1] ?? fw[2]).trim()
        if (!["400", "700", "normal", "bold", "inherit"].includes(v)) segnala(`font-weight ${v} (solo 400 o 700)`)
      }
      // stringhe tutte maiuscole nell'interfaccia
      if (!/^\s*import\s/.test(riga)) {
        for (const m of senzaCommento.matchAll(/["'`>]\s*([A-ZÀ-Ý][A-ZÀ-Ý0-9' ,.!?:;-]{3,})\s*(?=["'`<])/g)) {
          const parole = m[1].trim().split(/[\s]+/).filter((w) => /[A-ZÀ-Ý]{2,}/.test(w))
          if (parole.length && !parole.every((w) => SIGLE.has(w.replace(/[^A-ZÀ-Ý]/g, "")))) {
            segnala(`testo tutto maiuscolo "${m[1].trim()}" (sigle ammesse: PNG, WCAG...)`)
          }
        }
      }
    }
  })

  // ---------- icone Lucide: strokeWidth 1.5 e aria-hidden ----------
  if (jsx && importaLucide) {
    const nomi = []
    for (const m of testo.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']lucide-react["']/g)) {
      for (const p of m[1].split(",")) {
        const nome = p.trim().split(/\s+as\s+/).pop()
        if (nome && /^[A-Z]/.test(nome)) nomi.push(nome)
      }
    }
    for (const nome of nomi) {
      for (const m of testo.matchAll(new RegExp(`<${nome}\\b([^>]*?)/?>`, "gs"))) {
        const riga = testo.slice(0, m.index).split("\n").length
        const linea = righe[riga - 1] ?? ""
        if (/slop-ok\s*:/.test(linea)) continue
        if (!/strokeWidth=\{1\.5\}/.test(m[1])) errori.push(`${f}:${riga}: icona <${nome}> senza strokeWidth={1.5}`)
        if (!/aria-hidden|aria-label|title=/.test(m[1])) errori.push(`${f}:${riga}: icona <${nome}> senza aria-hidden (o aria-label)`)
      }
    }
  }
}

if (errori.length) {
  console.error(errori.join("\n"))
  console.error(`\ncheck:slop: ${errori.length} violazioni${eccezioni ? `, ${eccezioni} eccezioni slop-ok` : ""}`)
  process.exit(1)
}
console.log(`check:slop: ok (${file.length} file${eccezioni ? `, ${eccezioni} eccezioni slop-ok` : ""})`)
