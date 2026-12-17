import { onMounted, onUnmounted, ref } from 'vue'

const deferredPrompt = ref(null)
const isInstalled = ref(false)
const isOnline = ref(typeof navigator !== 'undefined' ? navigator.onLine : true)
const updateAvailable = ref(false)
let initialized = false

function checkStandalone() {
  if (typeof window === 'undefined') return false
  return (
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

  return {
    canInstall: deferredPrompt,
    isInstalled,
    isOnline,
    updateAvailable,
    promptInstall,
    applyUpdate
  }
}
