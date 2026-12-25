import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/styles/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')

const isNativeCapacitor = Boolean(window.Capacitor?.isNativePlatform?.())

if ('serviceWorker' in navigator && !isNativeCapacitor) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      const swUrl = `${import.meta.env.BASE_URL}sw.js`
      let hadController = Boolean(navigator.serviceWorker.controller)

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController) {
          window.dispatchEvent(new CustomEvent('nutrisattva:sw-updated'))
        }
        hadController = true
      })

      navigator.serviceWorker
        .register(swUrl, { updateViaCache: 'none' })
        .then((registration) => {
          if (registration.waiting) {
            window.dispatchEvent(new CustomEvent('nutrisattva:sw-updated'))
          }
          registration.update().catch(() => {})

          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
              registration.update().catch(() => {})
            }
          })
        })
        .catch(() => {
          // Non-fatal if browser blocks service workers in private/dev contexts
        })
    })
  } else {
    // In local Vite dev mode, unregister any previously installed SW so source edits load immediately
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister())
    })
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.filter((k) => k.startsWith('nutrisattva-')).forEach((k) => caches.delete(k))
      })
    }
  }
}
