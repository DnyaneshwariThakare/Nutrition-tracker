const STORAGE_PREFIX = 'nutrisattva_v1_'
const FORBIDDEN_SECRET_KEYS = new Set([
  'apiKey',
  'geminiApiKey',
  'gemini_api_key',
  'usdaApiKey',
  'secret',
  'token'
])

function sanitizeForStorage(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeForStorage)
  }
  if (value && typeof value === 'object') {
    const clean = {}
    for (const [k, v] of Object.entries(value)) {
      if (FORBIDDEN_SECRET_KEYS.has(k)) continue
      clean[k] = sanitizeForStorage(v)
    }
    return clean
  }
  return value
}

function getStorage() {
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage
  }
  return null
}

export const storageService = {
  get(key, fallback = null) {
    const store = getStorage()
    if (!store) return fallback
    try {
      const raw = store.getItem(STORAGE_PREFIX + key)
      if (!raw) return fallback
      return JSON.parse(raw)
    } catch {
      return fallback
    }
  },

  set(key, value) {
    const store = getStorage()
    if (!store) return false
    try {
      const sanitized = sanitizeForStorage(value)
      store.setItem(STORAGE_PREFIX + key, JSON.stringify(sanitized))
      return true
    } catch {
      return false
    }
  },

  remove(key) {
    const store = getStorage()
    if (!store) return
    store.removeItem(STORAGE_PREFIX + key)
  },

  clearAllAppData() {
    const store = getStorage()
    if (!store) return
    const keysToDelete = []
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i)
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToDelete.push(k)
      }
    }
    keysToDelete.forEach((k) => store.removeItem(k))
  }
}
