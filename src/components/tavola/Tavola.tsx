import { useEffect, useState, type CSSProperties } from "react"
import { Lock } from "lucide-react"
import { ContenutoFoto } from "./Miniatura"
import type { Catalogo } from "@/lib/direzioni/catalogo"
import { COMPOSIZIONI, type Forma, type IdComposizione, type Riquadro } from "@/lib/tavola/composizioni"
import { famiglia } from "@/lib/tavola/font"
import { angoloInterno, posto, ritaglio } from "@/lib/tavola/foto"
import { nomeImmagine, type Selezione, type Tavola as DatiTavola } from "@/lib/tavola/tavola"
import { crediti, etichetteColori, firma, impaginaTitolo, useFontPronti, type Riga } from "@/lib/tavola/titolo"
import { useMovimento } from "@/stato/useSchermata"
import "@/styles/tavola.css"

interface Proprieta {
  cat: Catalogo | null
  tavola: DatiTavola
  sel?: Selezione
  /** senza, la tavola è in sola lettura */
  onSeleziona?: (s: Selezione) => void
}

/** Tavole già montate: l'ingresso si vede solo la prima volta di ogni chiave. */
const viste = new Set<string>()

type Entrata = { ordine: number; dx?: number; dy?: number; zoom?: number }

/** Da dove e in che ordine entrano foto, colori e titolo, secondo la composizione. */
function entrata(id: IdComposizione, tipo: "foto" | "colore" | "titolo", i: number): Entrata {
  const ordine = tipo === "foto" ? i : tipo === "colore" ? 5 + i : 2
  if (id === "diagonale") {
    // foto e colori scorrono da sinistra a destra lungo il taglio obliquo
    const daSinistra = [1, 0, 2, 3, 4][i]
    return tipo === "titolo" ? { ordine: 0, dy: -24 } : { ordine: daSinistra + (tipo === "colore" ? 5 : 1), dx: -48 }
  }
  if (id === "cuneo") {
    if (tipo === "foto" && i === 1) return { ordine: 0, zoom: 0.8 }
    if (tipo === "foto") return { ordine: i || 1, dx: [-48, 0, 0, 48, 0][i], dy: [0, 0, -48, 0, 48][i] }
    return { ordine, dy: tipo === "colore" ? 24 : 0 }
  }
  if (id === "fascia") {
    // le due fasce si chiudono sul titolo
    if (tipo === "foto") return { ordine: i, dy: i < 3 ? -48 : 48 }
    return tipo === "titolo" ? { ordine: 5, zoom: 0.96 } : { ordine: 5 + i, dy: 24 }
  }
  return { ordine, dy: 24 }
}

const stileEntrata = ({ ordine, dx = 0, dy = 0, zoom = 1 }: Entrata) =>
  ({ "--ordine": ordine, "--dx": `${dx}px`, "--dy": `${dy}px`, "--zoom": zoom }) as CSSProperties

function Sagoma({ f, className, fill }: { f: Forma; className?: string; fill?: string }) {
  return f.tipo === "cerchio" ? (
    <circle cx={f.cx} cy={f.cy} r={f.r} className={className} style={fill ? { fill } : undefined} />
  ) : (
    <polygon points={f.punti.join(" ")} className={className} style={fill ? { fill } : undefined} />
  )
}

/** Contorni che seguono la forma: il CSS li mostra su selezione e focus. */
function Segni({ f, riquadro, campione }: { f: Forma; riquadro: Riquadro; campione?: string }) {
  return (
    <svg className="segni" viewBox={riquadro.join(" ")} preserveAspectRatio="none" aria-hidden="true">
      <Sagoma f={f} className="fuoco-nero" />
      <Sagoma f={f} className="fuoco-carta" />
      <Sagoma f={f} className="sel-accento largo" />
      <Sagoma f={f} className="sel-carta" />
      {campione ? <Sagoma f={f} fill={campione} /> : <Sagoma f={f} className="sel-accento stretto" />}
    </svg>
  )
}

function Lucchetto({ riquadro: [x, y, w, h], punto: [px, py] }: { riquadro: Riquadro; punto: [number, number] }) {
  return (
    <span
      aria-hidden="true"
      className="lucchetto"
      style={{ left: `${((px - x) / w) * 100}%`, top: `${((py - y) / h) * 100}%` }}
    >
      <Lock className="size-3" strokeWidth={1.5} aria-hidden="true" />
    </span>
  )
}

const ANCORA = { left: "start", center: "middle", right: "end" } as const

/** Attributi SVG di una riga: stessa posizione e stessa larghezza del fillText del PNG. */
const scritta = (r: Riga) => ({
  x: r.x,
  y: r.y,
  textAnchor: ANCORA[r.allinea],
  textLength: r.larghezza,
  lengthAdjust: "spacingAndGlyphs",
  fontFamily: famiglia(r.font),
  fontSize: r.corpo,
  fontWeight: r.peso, // slop-ok: 400 o 700, lo dice il tipo Riga
})

/** Il riquadro cliccabile di un colore comprende campione ed etichetta. */
function areaColore(composizione: IdComposizione, i: number): Riquadro {
  const { forma, testo } = COMPOSIZIONI[composizione].colori[i]
  const [fx, fy, fw, fh] = forma.riquadro
  const tx = testo.allinea === "center" ? testo.x - testo.w / 2 : testo.x
  // accanto al campione (Fascia) l'etichetta sta nella sua altezza
  const basso = testo.y < fy + fh ? fy + fh : testo.y + 48
  const x = Math.min(fx, tx)
  const y = Math.min(fy, testo.y)
  return [x, y, Math.max(fx + fw, tx + testo.w) - x, basso - y]
}

/** La tavola 16:9: titolo, 5 immagini e 5 colori, nelle stesse posizioni del PNG. */
export function Tavola(p: Proprieta) {
  return <Piano key={p.tavola.chiave} {...p} />
}

function Piano({ cat, tavola, sel, onSeleziona }: Proprieta) {
  const mov = useMovimento()
  useFontPronti(tavola)
  const [prima] = useState(() => ({ nuova: !viste.has(tavola.chiave), composizione: tavola.composizione }))
  const [cambiata, setCambiata] = useState(false)
  useEffect(() => {
    viste.add(tavola.chiave)
  }, [tavola.chiave])
  const id = tavola.composizione
  if (!cambiata && id !== prima.composizione) setCambiata(true)

  const monta = mov && prima.nuova && !cambiata
  const ingresso = (tipo: "foto" | "colore" | "titolo", i: number) =>
    monta ? { className: "monta", style: stileEntrata(entrata(id, tipo, i)) } : { className: "", style: {} }

  const g = COMPOSIZIONI[id]
  const Pezzo = onSeleziona ? "button" : "div"
  const comandi = (tipo: Selezione["tipo"], i: number) =>
    onSeleziona
      ? {
          type: "button" as const,
          "aria-pressed": sel?.tipo === tipo && sel.i === i,
          onClick: () => onSeleziona({ tipo, i }),
        }
      : { role: "img" }

  return (
    <div className="tavola" role="group" aria-label="Moodboard: 5 immagini e 5 colori">
      <div key={id} className={`piano ${mov && cambiata ? "dissolvi" : ""}`}>
        {g.foto.map((f, i) => {
          const m = tavola.immagini[i]
          const e = ingresso("foto", i)
          return (
            <Pezzo
              key={i}
              {...comandi("immagine", i)}
              className={`pezzo immagine ${e.className}`}
              style={{ ...posto(f.riquadro), clipPath: ritaglio(f), ...e.style }}
              aria-label={`Immagine ${i + 1}: ${nomeImmagine(cat, m)}${m.bloccato ? ", bloccato" : ""}`}
            >
              <ContenutoFoto
                cat={cat} tavola={tavola} immagine={m} riquadro={f.riquadro}
                className={mov ? "dissolvi" : undefined}
              />
              <Segni f={f} riquadro={f.riquadro} />
              {m.bloccato && <Lucchetto riquadro={f.riquadro} punto={angoloInterno(f)} />}
            </Pezzo>
          )
        })}
        {g.colori.map(({ forma }, i) => {
          const c = tavola.colori[i]
          const area = areaColore(id, i)
          const e = ingresso("colore", i)
          const [fx, fy, fw] = forma.riquadro
          return (
            <Pezzo
              key={i}
              {...comandi("colore", i)}
              className={`pezzo colore ${e.className}`}
              style={{ ...posto(area), ...e.style }}
              aria-label={`Colore ${i + 1}: ${c.hex.toUpperCase()} ${c.nome}${c.bloccato ? ", bloccato" : ""}`}
            >
              <Segni f={forma} riquadro={area} campione={c.hex} />
              {c.bloccato && <Lucchetto riquadro={area} punto={[fx + fw - 32, fy - 8]} />}
            </Pezzo>
          )
        })}
        <svg className="testi" viewBox="0 0 1920 1080">
          <g
            className={`tavola-titolo ${ingresso("titolo", 0).className}`}
            style={{ fontFamily: famiglia(tavola.font), ...ingresso("titolo", 0).style }}
          >
            {impaginaTitolo(tavola.parola, tavola.dir, tavola.font, id).map((r, i) => (
              <text key={i} {...scritta(r)}>{r.testo}</text>
            ))}
          </g>
          {etichetteColori(tavola).map((righe, i) => (
            // i nomi dei colori sono già nei pulsanti
            <g key={i} aria-hidden="true" {...ingresso("colore", i)}>
              {righe.map((r, k) => (
                <text key={k} {...scritta(r)}>{r.testo}</text>
              ))}
            </g>
          ))}
          {crediti(tavola).map((r) => (
            <text key={r.i} {...scritta(r)}>
              Foto di{" "}
              <a href={r.linkAutore} target="_blank" rel="noreferrer">{r.autore}</a>
              {" su "}
              <a href={r.linkFoto} target="_blank" rel="noreferrer" aria-label={`Unsplash, immagine ${r.i + 1}`}>Unsplash</a>
            </text>
          ))}
          <text {...scritta(firma(id))}>Moodset</text>
        </svg>
      </div>
    </div>
  )
}
