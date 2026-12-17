import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

const buildVersion = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)

// Stamps dist/sw.js with a unique build cache name so installed PWAs detect updates reliably.
function stampServiceWorkerPlugin(version) {
  return {
    name: 'stamp-service-worker',
    closeBundle() {
      const swPath = path.resolve('dist/sw.js')
      if (!fs.existsSync(swPath)) return
      const content = fs.readFileSync(swPath, 'utf8')
      fs.writeFileSync(swPath, content.replace('nutrisattva-shell-v1', `nutrisattva-shell-${version}`))
    }
  }
}

// GitHub Pages serves projects under /<repo-name>/ unless a custom domain is used.
// Set VITE_BASE_PATH=/your-repo-name/ during CI builds; defaults to './' for portable static builds.
export default defineConfig({
  plugins: [vue(), stampServiceWorkerPlugin(buildVersion)],
  base: process.env.VITE_BASE_PATH || './',
  define: {
    __APP_VERSION__: JSON.stringify(buildVersion)
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5173,
    open: false
  }
})
