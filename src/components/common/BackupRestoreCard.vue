<script setup>
import { ref } from 'vue'
import { backupService } from '@/services/backupService'
import { foodHistoryService } from '@/services/foodHistoryService'
import { useMealStore } from '@/stores/mealStore'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useProfileStore } from '@/stores/profileStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { toLocalDateKey } from '@/utils/dateUtils'

const mealStore = useMealStore()
const exerciseStore = useExerciseStore()
const profileStore = useProfileStore()
const settingsStore = useSettingsStore()

const importMode = ref('merge')
const restoreProfile = ref(true)
const importStatus = ref('')
const importError = ref('')
const fileInputRef = ref(null)

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function handleExportFullBackup() {
  const dateTag = toLocalDateKey()
  downloadFile(
    backupService.exportFullBackupJson(),
    `nutrisattva-backup-${dateTag}.json`,
    'application/json'
  )
}

function handleExportCsv() {
  const dateTag = toLocalDateKey()
  downloadFile(
    foodHistoryService.exportCsvString(),
    `nutrisattva-meals-${dateTag}.csv`,
    'text/csv;charset=utf-8;'
  )
}

async function handleImportFile(event) {
  const file = event.target.files?.[0]
  if (!file) return

  importStatus.value = ''
  importError.value = ''

  try {
    const text = await file.text()
    const result = backupService.importBackupJson(text, {
      mode: importMode.value,
      restoreProfile: restoreProfile.value
    })

    mealStore.refreshLogs()
    exerciseStore.reloadFromStorage()
    profileStore.reloadFromStorage()
    settingsStore.reloadFromStorage()

    const parts = [
      `${result.entriesImported} meal item(s) across ${result.daysImported} day(s)`
    ]
    if (result.exerciseEntriesImported > 0) {
      parts.push(`${result.exerciseEntriesImported} exercise session(s)`)
    }
    if (result.recipesImported > 0) parts.push(`${result.recipesImported} custom recipe(s)`)
    if (result.restoredProfile) parts.push('profile & targets')

    importStatus.value = `Backup restored (${result.mode} mode): ${parts.join(', ')}.`
  } catch (err) {
    importError.value = err.message || 'Could not import the selected backup file.'
  } finally {
    if (fileInputRef.value) {
      fileInputRef.value.value = ''
    }
  }
}
</script>

<template>
  <div class="card">
    <div class="flex-between flex-wrap">
      <div>
        <h3 style="font-size: 17px">Backup &amp; Restore Data</h3>
        <p class="text-xs text-secondary mt-1">
          Export your meals, profile, targets, and custom recipes before reinstalling or switching phones, then import the file anytime.
        </p>
      </div>
      <div class="flex-row flex-wrap">
        <button type="button" class="btn btn-primary btn-sm" @click="handleExportFullBackup">
          Export Full Backup (JSON)
        </button>
        <button type="button" class="btn btn-outline btn-sm" @click="handleExportCsv">
          Export CSV
        </button>
      </div>
    </div>

    <div class="card-soft mt-3">
      <div class="grid-2" style="align-items: center; gap: 12px">
        <div class="grid" style="gap: 8px">
          <div class="form-group">
            <label class="form-label">Restore Mode</label>
            <select v-model="importMode" class="form-select">
              <option value="merge">Merge with existing data (Keep current meals)</option>
              <option value="replace">Replace all meals (Clean restore on fresh install)</option>
            </select>
          </div>
          <label class="flex-row text-xs text-secondary" style="cursor: pointer">
            <input v-model="restoreProfile" type="checkbox" />
            <span>Also restore User Profile, Targets &amp; App Preferences</span>
          </label>
        </div>

        <div style="display: flex; flex-direction: column; gap: 6px; align-items: flex-start">
          <input
            ref="fileInputRef"
            type="file"
            accept=".json,application/json"
            style="display: none"
            @change="handleImportFile"
          />
          <button
            type="button"
            class="btn btn-secondary"
            @click="fileInputRef?.click()"
          >
            Import Backup (.json)
          </button>
          <span class="text-xs text-muted">
            Supports NutriSattva full backups (.json) and older history exports.
          </span>
        </div>
      </div>

      <div v-if="importStatus" class="alert alert-success mt-3">{{ importStatus }}</div>
      <div v-if="importError" class="alert alert-danger mt-3">{{ importError }}</div>
    </div>
  </div>
</template>
