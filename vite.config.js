import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

// Runs the /api functions (Vercel serverless on production) inside the Vite dev server.
function localApi() {
  return {
    name: 'viora-local-api',
    configureServer(server) {
      Object.assign(process.env, loadEnv('development', process.cwd(), ''))
      server.middlewares.use(async (req, res, next) => {
        const path = req.url.split('?')[0]
        if (!path.startsWith('/api/')) return next()
        try {
          const mod = await server.ssrLoadModule(resolve(import.meta.dirname, '.' + path + '.js'))
          let raw = ''
          for await (const chunk of req) raw += chunk
          try { req.body = raw ? JSON.parse(raw) : {} } catch { req.body = {} }
          await mod.default(req, res)
        } catch (e) {
          res.statusCode = e.code === 'ERR_LOAD_URL' || /Failed to load/.test(e.message) ? 404 : 500
          res.end(JSON.stringify({ error: e.message }))
        }
      })
    },
  }
}

// base './' lets the built site run from any folder (e.g. http://localhost/viora/dist/)
export default defineConfig({
  base: './',
  plugins: [vue(), localApi()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin/index.html'),
      },
    },
  },
})
