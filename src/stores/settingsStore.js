import { defineStore } from 'pinia'
import { ref } from 'vue'
import { storageService } from '@/services/storageService'

const SETTINGS_STORAGE_KEY = 'app_settings'

const DEFAULT_SETTINGS = {
  // Never store API keys in settings/localStorage — only the Worker URL endpoint.
  workerUrl: import.meta.env.VITE_AI_WORKER_URL || '',
  dietPreference: 'vegetarian',
  showMicronutrients: true,
  defaultMealCategory: 'lunch'
}

export const useSettingsStore = defineStore('settings', () => {
  const saved = storageService.get(SETTINGS_STORAGE_KEY, null)
  const settings = ref({
    ...DEFAULT_SETTINGS,
    ...(saved || {})
  })

  function updateSettings(patch) {
    settings.value = {
      ...settings.value,
      ...patch
    }
    storageService.set(SETTINGS_STORAGE_KEY, settings.value)
  }

  function resetSettings() {
    settings.value = { ...DEFAULT_SETTINGS }
    storageService.set(SETTINGS_STORAGE_KEY, settings.value)
  }

  function reloadFromStorage() {
    const fresh = storageService.get(SETTINGS_STORAGE_KEY, null)
    settings.value = {
      ...DEFAULT_SETTINGS,
      ...(fresh || {})
    }
  }

  return {
    settings,
    updateSettings,
    resetSettings,
    reloadFromStorage
  }
})
