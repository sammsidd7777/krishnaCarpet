import { defineConfig, loadEnv, type Plugin } from 'vite'
import path from 'path'
import { readFile } from 'node:fs/promises'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// Keep the source filename intact while serving the extensionless JPEG correctly in development.
function serveExtensionlessHomeImage(): Plugin {
  const imagePath = path.resolve(__dirname, 'src/assets/home')

  return {
    name: 'serve-extensionless-home-image',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url !== '/src/assets/home' || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next()
        }

        readFile(imagePath).then(
          (image) => {
            res.setHeader('Content-Type', 'image/jpeg')
            res.setHeader('Content-Length', image.byteLength)
            res.end(req.method === 'HEAD' ? undefined : image)
          },
          next,
        )
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget = env.BACKEND_URL?.trim().replace(/\/+$/, '')
  const configuredApiUrl = (env.VITE_API_BASE_URL || env.VITE_API_URL || '').trim()
  const isLocalApiUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(configuredApiUrl)
  const isHttpsApiUrl = /^https:\/\/[^/]+(?:\/.*)?$/i.test(configuredApiUrl)

  if (mode === 'production' && (!isHttpsApiUrl || isLocalApiUrl)) {
    throw new Error('Set VITE_API_BASE_URL to the production API URL before building.')
  }

  return {
    plugins: [
      // The React and Tailwind plugins are both required for Make, even if
      // Tailwind is not being actively used – do not remove them
      react(),
      tailwindcss(),
      serveExtensionlessHomeImage(),
    ],
    resolve: {
      alias: {
        // Alias @ to the src directory
        '@': path.resolve(__dirname, './src'),
      },
    },
    // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
    server: backendTarget
      ? {
          proxy: {
            '/api': { target: backendTarget, changeOrigin: true },
            '/uploads': { target: backendTarget, changeOrigin: true },
            '/socket.io': { target: backendTarget, ws: true, changeOrigin: true },
          },
        }
      : undefined,
    assetsInclude: ['**/*.svg', '**/*.csv', '**/src/assets/home'],
    // Give static hosts the MIME type needed for the extensionless source image.
    build: {
      rollupOptions: {
        output: {
          assetFileNames: (assetInfo) =>
            assetInfo.name?.replace(/\.$/, '') === 'home'
              ? 'assets/home-[hash].jpg'
              : 'assets/[name]-[hash][extname]',
        },
      },
    },
  }
})
