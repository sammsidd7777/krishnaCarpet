import { defineConfig, type Plugin } from 'vite'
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

export default defineConfig({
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
  server: {
    proxy: {
      '/api': {
        target: `http://127.0.0.1:${Number(process.env.BACKEND_PORT)}`,
        changeOrigin: true,
      },
      '/uploads': {
        target: `http://127.0.0.1:${Number(process.env.BACKEND_PORT)}`,
        changeOrigin: true,
      },
      '/socket.io': {
        target: `http://127.0.0.1:${Number(process.env.BACKEND_PORT)}`,
        ws: true,
        changeOrigin: true,
      },
    },
  },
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
})
