import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { fileURLToPath } from 'node:url'
import type { Plugin, ViteDevServer } from 'vite'
import { type CheckedModule, validateModules } from '../../src/lib/module-content.ts'

/*
  Dev-only visual editor for the module text.
  Open http://localhost:5173/__dev/edit-modules while `npm run dev` is running.
  /__dev/module-preview?n=1 shows the real module page without signing in.
  It reads src/content/new-modules.ts and, on Save, writes it back. `apply: 'serve'` keeps all of
  this out of `vite build`, so the live app has neither the page nor the save endpoint.
*/

const CONTENT = fileURLToPath(new URL('../../src/content/new-modules.ts', import.meta.url))
const PAGE = fileURLToPath(new URL('./editor.html', import.meta.url))
const PREVIEW = fileURLToPath(new URL('./preview.html', import.meta.url))
const MARKER = 'export const MODULES'

/** A fingerprint of the content file, so a save from an out-of-date editor tab is refused. */
const version = async () =>
  createHash('md5')
    .update(await readFile(CONTENT, 'utf8'))
    .digest('hex')

type Module = CheckedModule

/** Keep the file's header and types; regenerate only the MODULES list. */
async function render(modules: Module[]): Promise<string> {
  const current = await readFile(CONTENT, 'utf8')
  const head = current.slice(0, current.indexOf(MARKER))
  let src = `${head}${MARKER}: Module[] = ${JSON.stringify(modules, null, 2)}\n`
  try {
    const prettier = await import('prettier')
    const options = (await prettier.resolveConfig(CONTENT)) ?? {}
    src = await prettier.format(src, { ...options, filepath: CONTENT })
  } catch {
    // Prettier missing or failed: the JSON layout above is still valid TypeScript.
  }
  return src
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', (c: Buffer) => {
      body += c
      if (body.length > 2_000_000) reject(new Error('too large'))
    })
    req.on('end', () => resolve(body))
    req.on('error', reject)
  })
}

const send = (res: ServerResponse, code: number, body: string, type = 'application/json') => {
  res.statusCode = code
  res.setHeader('Content-Type', type)
  res.setHeader('Cache-Control', 'no-store')
  res.end(body)
}

/** Only the editor page itself (same host) may save; blocks other sites posting to it. */
function sameOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin
  if (!origin || !req.headers.host) return false
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

export function moduleEditor(): Plugin {
  return {
    name: 'dev-module-editor',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0]
        try {
          if (path === '/__dev/edit-modules' && req.method === 'GET') {
            // Through Vite, so the page can import the app's own React components for its preview.
            const page = await server.transformIndexHtml(
              req.url ?? path,
              await readFile(PAGE, 'utf8'),
            )
            return send(res, 200, page, 'text/html; charset=utf-8')
          }
          if (path === '/__dev/module-preview' && req.method === 'GET') {
            const html = await server.transformIndexHtml(
              req.url ?? path,
              await readFile(PREVIEW, 'utf8'),
            )
            return send(res, 200, html, 'text/html; charset=utf-8')
          }
          if (path === '/__dev/modules' && req.method === 'GET') {
            const mod = await server.ssrLoadModule('/src/content/new-modules.ts')
            res.setHeader('X-Content-Version', await version())
            return send(res, 200, JSON.stringify(mod.MODULES))
          }
          if (path === '/__dev/save-modules' && req.method === 'POST') {
            if (!sameOrigin(req)) return send(res, 403, '{"error":"Wrong origin"}')
            if (!req.headers['content-type']?.startsWith('application/json'))
              return send(res, 415, '{"error":"Expected JSON"}')
            // The file changed since this editor loaded it (another tab, or a hand edit): refuse,
            // so an old page can never overwrite newer work.
            const base = req.headers['x-content-version']
            if (base && base !== (await version()))
              return send(
                res,
                409,
                '{"error":"The module text changed since this page was opened. Copy any new wording, then reload the page."}',
              )
            const modules = validateModules(JSON.parse(await readBody(req)))
            if (!modules) return send(res, 400, '{"error":"That content has an unexpected shape"}')
            await writeFile(CONTENT, await render(modules), 'utf8')
            return send(res, 200, JSON.stringify({ ok: true, version: await version() }))
          }
        } catch (e) {
          return send(
            res,
            500,
            JSON.stringify({ error: e instanceof Error ? e.message : 'Failed' }),
          )
        }
        next()
      })
    },
  }
}
