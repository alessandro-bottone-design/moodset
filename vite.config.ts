import path from 'node:path'
import type { IncomingMessage } from 'node:http'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * Sviluppo locale delle funzioni in api/ senza `vercel dev` (che chiede login e link al progetto).
 * Serve /api/<nome> importando lo stesso file api/<nome>.ts e legge .env.local.
 */
function apiLocale(mode: string): Plugin {
  return {
    name: 'moodset-api-locale',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(mode, import.meta.dirname, '')
      for (const k of ['GEMINI_API_KEY', 'UNSPLASH_ACCESS_KEY', 'GEMINI_MODEL']) {
        if (env[k] && !process.env[k]) process.env[k] = env[k]
      }
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const m = /^\/api\/([a-z0-9-]+)\/?$/.exec(url.pathname)
        if (!m) return next()
        try {
          const modulo = await server.ssrLoadModule(`/api/${m[1]}.ts`)
          const gestore = modulo[req.method ?? 'GET']
          if (typeof gestore !== 'function') {
            res.statusCode = 405
            res.setHeader('content-type', 'application/json')
            res.end('{"errore":"metodo-non-consentito"}')
            return
          }
          const corpo = req.method === 'GET' || req.method === 'HEAD' ? undefined : await leggiCorpo(req)
          const richiesta = new Request(url, { method: req.method, headers: req.headers as Record<string, string>, body: corpo })
          const risposta: Response = await gestore(richiesta)
          res.statusCode = risposta.status
          risposta.headers.forEach((v, k) => res.setHeader(k, v))
          res.end(Buffer.from(await risposta.arrayBuffer()))
        } catch (e) {
          if (e instanceof Error && /Cannot find module|Failed to load url/.test(e.message)) return next()
          server.config.logger.error(`api: ${e instanceof Error ? e.name : 'errore'}`)
          res.statusCode = 500
          res.setHeader('content-type', 'application/json')
          res.end('{"errore":"errore-a-monte"}')
        }
      })
    },
  }
}

async function leggiCorpo(req: IncomingMessage): Promise<Buffer> {
  const pezzi: Buffer[] = []
  for await (const p of req) pezzi.push(p as Buffer)
  return Buffer.concat(pezzi)
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), apiLocale(mode)],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
}))
