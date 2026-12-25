import { onMounted, onUnmounted, ref } from 'vue'

const rawBase = typeof import.meta?.env?.BASE_URL === 'string' ? import.meta.env.BASE_URL : './'
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

export const ANDROID_APK_URL = `${normalizedBase}downloads/NutriSattva.apk`

function checkNativeCapacitor() {
  return typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.())
}

const deferredPrompt = ref(null)
const isInstalled = ref(false)
const isNativeApp = ref(checkNativeCapacitor())
const isOnline = ref(typeof navigator !== 'undefined' ? navigator.onLine : true)
const updateAvailable = ref(false)
let initialized = false

function checkStandalone() {
  if (typeof window === 'undefined') return false
  return (
    checkNativeCapacitor() ||
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true
  )
}

function handleBeforeInstallPrompt(e) {
  e.preventDefault()
  deferredPrompt.value = e
}

function handleAppInstalled() {
  deferredPrompt.value = null
  isInstalled.value = true
}

function handleOnline() {
  isOnline.value = true
}

function handleOffline() {
  isOnline.value = false
}

function handleSwUpdated() {
  updateAvailable.value = true
}

export function usePwaInstall() {
  onMounted(() => {
    isNativeApp.value = checkNativeCapacitor()
    isInstalled.value = checkStandalone()
    if (!initialized && typeof window !== 'undefined') {
      initialized = true
      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.addEventListener('appinstalled', handleAppInstalled)
      window.addEventListener('online', handleOnline)
      window.addEventListener('offline', handleOffline)
      window.addEventListener('nutrisattva:sw-updated', handleSwUpdated)
    }
  })

  onUnmounted(() => {
    // Keep singleton listeners alive across route changes
  })

  async function promptInstall() {
    if (!deferredPrompt.value) return false
    deferredPrompt.value.prompt()
    const choice = await deferredPrompt.value.userChoice
    if (choice?.outcome === 'accepted') {
      deferredPrompt.value = null
      return true
    }
    return false
  }

  function applyUpdate() {
    window.location.reload()
  }

  async function checkForUpdates() {
    if (checkNativeCapacitor()) {
      return 'native'
    }
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return 'unsupported'
    }
    const reg = await navigator.serviceWorker.getRegistration()
    if (!reg) return 'unsupported'
    await reg.update()
    if (reg.installing || reg.waiting) {
      updateAvailable.value = true
      return 'found'
    }
    return updateAvailable.value ? 'found' : 'up-to-date'
  }

  return {
    canInstall: deferredPrompt,
    isInstalled,
    isNativeApp,
    isOnline,
    updateAvailable,
    apkDownloadUrl: ANDROID_APK_URL,
    promptInstall,
    applyUpdate,
    checkForUpdates
  }
}
