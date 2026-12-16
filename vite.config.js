import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// GitHub Pages serves projects under /<repo-name>/ unless a custom domain is used.
// Set VITE_BASE_PATH=/your-repo-name/ during CI builds; defaults to './' for portable static builds.
export default defineConfig({
  plugins: [vue()],
  base: process.env.VITE_BASE_PATH || './',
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
