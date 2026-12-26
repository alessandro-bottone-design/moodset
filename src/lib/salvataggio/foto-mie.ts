import { useEffect, useState } from "react"
import { hex } from "@/lib/direzioni/palette"
import { TOKEN } from "@/lib/token"

/* Le foto dell'utente restano nel suo browser (IndexedDB): nessun invio in rete. */

const ARCHIVIO = "foto"
const TIPI = ["image/jpeg", "image/png", "image/webp"]
const PESO_MASSIMO = 25 * 1024 * 1024
const LATO_MASSIMO = 1920
/** Prima di quest'età una foto non si elimina: un'altra scheda potrebbe averla appena aggiunta. */
const ETA_MINIMA = 60 * 60 * 1000

/** I byte e non il Blob: Safari in navigazione privata non salva i Blob in IndexedDB. */
interface Voce {
  byte: ArrayBuffer
  quando: number
}

const SENZA_ARCHIVIO =
  "Il browser non permette di salvare le foto (succede in navigazione privata). Riprova in una finestra normale."

let apertura: Promise<IDBDatabase> | null = null

function apri(): Promise<IDBDatabase> {
  apertura ??= new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open("moodset", 1)
    r.onupgradeneeded = () => r.result.createObjectStore(ARCHIVIO)
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  }).catch((e: unknown) => {
    apertura = null
    throw e
  })
  return apertura
}

/** Una transazione sull'archivio; la promessa si risolve quando è stata scritta davvero. */
async function transazione<T>(modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await apri()
  return new Promise<T>((ok, no) => {
    const tx = db.transaction(ARCHIVIO, modo)
    const richiesta = f(tx.objectStore(ARCHIVIO))
    tx.oncomplete = () => ok(richiesta.result)
    tx.onerror = tx.onabort = () => no(tx.error ?? richiesta.error)
  })
}

/** Ridisegna la foto, al massimo di 1920 px: restano solo i pixel, senza metadati né posizione. */
async function ridisegna(file: File): Promise<{ blob: Blob; colore: string }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  const scala = Math.min(1, LATO_MASSIMO / Math.max(bitmap.width, bitmap.height))
  const tela = document.createElement("canvas")
  tela.width = Math.max(1, Math.round(bitmap.width * scala))
  tela.height = Math.max(1, Math.round(bitmap.height * scala))
  const ctx = tela.getContext("2d")!
  // il JPEG non ha trasparenza: sotto va il bianco della tavola
  ctx.fillStyle = TOKEN.tavola
  ctx.fillRect(0, 0, tela.width, tela.height)
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(bitmap, 0, 0, tela.width, tela.height)
  bitmap.close()

  const piccola = document.createElement("canvas")
  piccola.width = piccola.height = 64
  const p = piccola.getContext("2d", { willReadFrequently: true })!
  p.drawImage(tela, 0, 0, 64, 64)
  const pixel = p.getImageData(0, 0, 64, 64).data
  const somma = [0, 0, 0]
  for (let k = 0; k < pixel.length; k += 4) for (let c = 0; c < 3; c++) somma[c] += pixel[k + c]
  const colore = hex(somma.map((v) => v / (pixel.length / 4))).toUpperCase()

  const blob = await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/jpeg", 0.9))
  if (!blob) throw new Error("codifica fallita")
  return { blob, colore }
}

/** Salva una foto dell'utente. Gli errori hanno un messaggio da mostrare così com'è. */
export async function aggiungiFoto(file: File): Promise<{ id: string; nome: string; colore: string }> {
  if (!TIPI.includes(file.type)) throw new Error("Questo file non va bene: scegli una foto JPEG, PNG o WebP.")
  if (file.size > PESO_MASSIMO) throw new Error("La foto pesa più di 25 MB. Scegline una più leggera.")
  let pronta: { blob: Blob; colore: string }
  try {
    pronta = await ridisegna(file)
  } catch {
    throw new Error("Non riesco a leggere questa foto: il file sembra rovinato. Scegline un'altra.")
  }
  // l'ora nell'id basta a non avere doppioni; randomUUID manca su http dal telefono
  const id = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8)
  const byte = await pronta.blob.arrayBuffer()
  try {
    await transazione("readwrite", (s) => s.put({ byte, quando: Date.now() } satisfies Voce, id))
  } catch (e) {
    throw new Error(
      e instanceof DOMException && e.name === "QuotaExceededError"
        ? "Nel browser non c'è più spazio per la foto. Libera spazio e riprova."
        : SENZA_ARCHIVIO,
    )
  }
  return { id, nome: file.name.slice(0, 100), colore: pronta.colore }
}

const indirizzi = new Map<string, Promise<string | null>>()

/** L'object URL della foto, o null se non c'è più (o l'archivio non è disponibile). */
export function urlFotoMia(id: string): Promise<string | null> {
  let p = indirizzi.get(id)
  if (!p) {
    p = transazione<Voce | undefined>("readonly", (s) => s.get(id))
      .then((voce) => (voce ? URL.createObjectURL(new Blob([voce.byte], { type: "image/jpeg" })) : null))
      .catch(() => null)
      .then((url) => {
        if (!url) indirizzi.delete(id)
        return url
      })
    indirizzi.set(id, p)
  }
  return p
}

export function useFotoMia(id: string | null): string | null {
  const [foto, setFoto] = useState<{ id: string; url: string | null } | null>(null)
  useEffect(() => {
    if (!id) return
    let attiva = true
    void urlFotoMia(id).then((url) => {
      if (attiva) setFoto({ id, url })
    })
    return () => { attiva = false }
  }, [id])
  return foto && foto.id === id ? foto.url : null
}

/**
 * Elimina le foto che nessuna tavola usa più. Da chiamare solo all'avvio, quando Annulla e Ripeti
 * sono vuoti: altrimenti si cancellerebbe una foto ancora raggiungibile.
 */
export async function pulisciFoto(idInUso: Iterable<string>) {
  const usati = new Set(idInUso)
  try {
    for (const id of (await transazione("readonly", (s) => s.getAllKeys())) as string[]) {
      if (usati.has(id)) continue
      const voce = await transazione<Voce | undefined>("readonly", (s) => s.get(id))
      if (voce && Date.now() - voce.quando < ETA_MINIMA) continue
      await transazione("readwrite", (s) => s.delete(id))
      void indirizzi.get(id)?.then((url) => url && URL.revokeObjectURL(url))
      indirizzi.delete(id)
    }
  } catch {
    // archivio non disponibile: non c'è niente da pulire
  }
}
