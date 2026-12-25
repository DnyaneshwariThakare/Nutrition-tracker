<script setup>
import { ref } from 'vue'
import BackupRestoreCard from '@/components/common/BackupRestoreCard.vue'
import { usePwaInstall } from '@/composables/usePwaInstall'
import { MEAL_CATEGORIES } from '@/services/foodHistoryService'
import { useSettingsStore } from '@/stores/settingsStore'

const settingsStore = useSettingsStore()
const {
  canInstall,
  isInstalled,
  isNativeApp,
  isOnline,
  updateAvailable,
  apkDownloadUrl,
  promptInstall,
  applyUpdate,
  checkForUpdates
} = usePwaInstall()
const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev'
const updateCheckMsg = ref('')
const isCheckingUpdates = ref(false)

async function handleCheckUpdates() {
  isCheckingUpdates.value = true
  updateCheckMsg.value = ''
  try {
    const res = await checkForUpdates()
    if (res === 'native') {
      updateCheckMsg.value = 'You are running inside the native Android APK.'
    } else if (res === 'found') {
      updateCheckMsg.value = 'New update found! Click "Refresh Now" to load it.'
    } else if (res === 'up-to-date') {
      updateCheckMsg.value = 'You are running the latest deployed version.'
    } else {
      updateCheckMsg.value = 'Service Worker updates are active in production builds.'
    }
  } finally {
    isCheckingUpdates.value = false
  }
}

const workerUrlInput = ref(settingsStore.settings.workerUrl || '')
const dietPreference = ref(settingsStore.settings.dietPreference || 'vegetarian')
const defaultMealCategory = ref(settingsStore.settings.defaultMealCategory || 'lunch')
const showMicronutrients = ref(Boolean(settingsStore.settings.showMicronutrients))

const healthStatus = ref('')
const healthError = ref('')
const isTestingWorker = ref(false)
const saveBanner = ref(false)

function saveSettings() {
  settingsStore.updateSettings({
    workerUrl: workerUrlInput.value.trim().replace(/\/+$/, ''),
    dietPreference: dietPreference.value,
    defaultMealCategory: defaultMealCategory.value,
    showMicronutrients: showMicronutrients.value
  })
  saveBanner.value = true
  setTimeout(() => {
    saveBanner.value = false
  }, 3000)
}

async function testWorkerConnection() {
  const base = workerUrlInput.value.trim().replace(/\/+$/, '')
  healthStatus.value = ''
  healthError.value = ''
  if (!base) {
    healthError.value = 'Enter a Cloudflare Worker URL first (e.g. http://localhost:8787).'
    return
  }

  isTestingWorker.value = true
  try {
    const res = await fetch(`${base}/api/health`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
    healthStatus.value = `Connected! Gemini key configured on Worker: ${
      data.geminiConfigured ? 'Yes' : 'No (set GEMINI_API_KEY secret)'
    }`
  } catch (err) {
    healthError.value = `Could not reach Worker: ${err.message}`
  } finally {
    isTestingWorker.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Settings &amp; Security</h1>
        <p class="page-subtitle">
          Configure your Cloudflare Worker AI endpoint and display preferences.
        </p>
      </div>
    </div>

    <div v-if="saveBanner" class="alert alert-success mb-4">
      Settings saved locally.
    </div>

    <div class="grid-2">
      <!-- AI Worker Configuration -->
      <div class="card">
        <h3 style="font-size: 17px">AI Vision Backend (Cloudflare Worker)</h3>
        <div class="alert alert-info mt-3 mb-3">
          <strong>Security Architecture</strong>
          <span>
            Gemini API keys are never stored in browser <code>localStorage</code> or frontend JavaScript.
            Your key lives exclusively as a Cloudflare Worker secret (<code>GEMINI_API_KEY</code>).
          </span>
        </div>

        <div class="form-group">
          <label class="form-label">Cloudflare Worker Proxy URL</label>
          <input
            v-model="workerUrlInput"
            type="url"
            class="form-input"
            placeholder="https://nutrisattva-worker.your-name.workers.dev or http://localhost:8787"
          />
          <span class="form-help">
            For local development, run <code>npx wrangler dev</code> inside <code>worker/</code> and use <code>http://localhost:8787</code>.
          </span>
        </div>

        <div class="flex-row flex-wrap mt-3">
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            :disabled="isTestingWorker"
            @click="testWorkerConnection"
          >
            {{ isTestingWorker ? 'Testing...' : 'Test Worker Health' }}
          </button>
          <button type="button" class="btn btn-primary btn-sm" @click="saveSettings">
            Save Settings
          </button>
        </div>

        <div v-if="healthStatus" class="alert alert-success mt-3">{{ healthStatus }}</div>
        <div v-if="healthError" class="alert alert-danger mt-3">{{ healthError }}</div>
      </div>

      <!-- Preferences -->
      <div class="card">
        <h3 style="font-size: 17px">App Preferences</h3>

        <div class="form-group mt-3">
          <label class="form-label">Dietary Preference</label>
          <select v-model="dietPreference" class="form-select">
            <option value="vegetarian">Vegetarian (Indian Home Style)</option>
            <option value="eggetarian">Eggetarian</option>
            <option value="non_vegetarian">Non-Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="jain">Jain</option>
          </select>
        </div>

        <div class="form-group mt-3">
          <label class="form-label">Default Meal Category</label>
          <select v-model="defaultMealCategory" class="form-select">
            <option v-for="meal in MEAL_CATEGORIES" :key="meal.id" :value="meal.id">
              {{ meal.label }}
            </option>
          </select>
        </div>

        <label class="flex-row mt-4 text-sm" style="cursor: pointer">
          <input v-model="showMicronutrients" type="checkbox" />
          <span>Show sugar, sodium, vitamins &amp; minerals on Dashboard</span>
        </label>

        <div class="mt-4" style="display: flex; justify-content: flex-end">
          <button type="button" class="btn btn-primary" @click="saveSettings">
            Save Preferences
          </button>
        </div>
      </div>

      <!-- Android / Mobile App Install Card -->
      <div class="card" style="grid-column: 1 / -1">
        <div class="flex-between flex-wrap">
          <div>
            <h3 style="font-size: 17px">Android Mobile App &amp; Offline Support</h3>
            <p class="text-xs text-secondary mt-1">
              Install NutriSattva on your Android phone directly from Chrome—no Play Store required.
            </p>
          </div>
          <div class="flex-row flex-wrap">
            <span class="badge badge-recipe">Build {{ appVersion }}</span>
            <span class="badge" :class="isOnline ? 'badge-verified' : 'badge-estimated'">
              {{ isOnline ? 'Online' : 'Offline Ready' }}
            </span>
            <span class="badge" :class="isInstalled ? 'badge-verified' : 'badge-recipe'">
              {{ isInstalled ? 'Installed as App' : 'Web Browser Mode' }}
            </span>
          </div>
        </div>

        <div class="flex-row flex-wrap mt-3">
          <button
            type="button"
            class="btn btn-outline btn-sm"
            :disabled="isCheckingUpdates"
            @click="handleCheckUpdates"
          >
            {{ isCheckingUpdates ? 'Checking...' : 'Check for App Update' }}
          </button>
          <button
            v-if="updateAvailable"
            type="button"
            class="btn btn-primary btn-sm"
            @click="applyUpdate"
          >
            Refresh Now
          </button>
          <span v-if="updateCheckMsg" class="text-xs text-secondary">{{ updateCheckMsg }}</span>
        </div>

        <div class="card-soft mt-3">
          <div v-if="isNativeApp" class="text-sm">
            <strong>Running as Native Android APK.</strong> All Indian recipes, exercise MET calculations, and your meal &amp; exercise logs work 100% offline on this device.
          </div>
          <div v-else-if="isInstalled" class="text-sm">
            <strong>Running as Standalone Web App (PWA).</strong> Your meal history is saved on this device and works offline for Indian recipes &amp; manual logging.
          </div>
          <div v-else-if="canInstall" class="flex-between flex-wrap">
            <span class="text-sm">
              Install directly via Chrome as a Web App (PWA) with automatic updates, or download the Android APK file.
            </span>
            <button type="button" class="btn btn-primary btn-sm" @click="promptInstall">
              Install Web App (PWA)
            </button>
          </div>
          <div v-else class="text-xs text-secondary">
            <strong>How to install Web App (PWA) on Android Chrome:</strong>
            <ol style="margin: 6px 0 0 18px; padding: 0">
              <li>Open this app URL in <strong>Google Chrome</strong> on Android.</li>
              <li>Tap the <strong>⋮ (three dots)</strong> menu in the top-right corner.</li>
              <li>Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) → <strong>Install</strong>.</li>
            </ol>
          </div>

          <div
            v-if="!isNativeApp"
            class="flex-between flex-wrap mt-3"
            style="padding-top: 12px; border-top: 1px solid var(--border-soft)"
          >
            <div>
              <strong class="text-sm">Android Installer (.apk)</strong>
              <div class="text-xs text-muted">
                Direct download of <code>NutriSattva.apk</code> (no login required; enable &ldquo;Install unknown apps&rdquo; once if prompted).
              </div>
            </div>
            <a
              :href="apkDownloadUrl"
              download="NutriSattva.apk"
              class="btn btn-secondary btn-sm"
            >
              Download Android (.apk)
            </a>
          </div>
        </div>
      </div>

      <!-- Backup & Restore Data Card -->
      <div style="grid-column: 1 / -1">
        <BackupRestoreCard />
      </div>
    </div>
  </div>
</template>
