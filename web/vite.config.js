import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function copySeoAssets() {
  return {
    name: 'copy-seo-assets',
    closeBundle() {
      const seoDir = path.resolve('src/seo')
      const distDir = path.resolve('dist')
      if (!fs.existsSync(seoDir) || !fs.existsSync(distDir)) return
      for (const file of ['robots.txt', 'sitemap.xml']) {
        const src = path.join(seoDir, file)
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(distDir, file))
        }
      }
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), copySeoAssets()],
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  esbuild: {
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : []
  },
  server: {
    open: true
  },
  build: {
    chunkSizeWarningLimit: 2000
  }
})
