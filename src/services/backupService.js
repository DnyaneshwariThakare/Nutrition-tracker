import { storageService } from './storageService.js'
import { foodHistoryService } from './foodHistoryService.js'
import { exerciseHistoryService } from './exerciseHistoryService.js'

const PROFILE_KEY = 'user_profile'
const SETTINGS_KEY = 'app_settings'
const CUSTOM_RECIPES_KEY = 'custom_recipes'

function isValidDateKey(key) {
  return typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key)
}

function sanitizeLogsMap(rawLogs) {
  if (!rawLogs || typeof rawLogs !== 'object' || Array.isArray(rawLogs)) {
    return {}
  }
  const clean = {}
  for (const [dateKey, entries] of Object.entries(rawLogs)) {
    if (!isValidDateKey(dateKey) || !Array.isArray(entries)) continue
    const validEntries = entries.filter(
      (e) => e && typeof e === 'object' && typeof e.name === 'string' && e.nutrition
    )
    if (validEntries.length > 0) {
      clean[dateKey] = validEntries
    }
  }
  return clean
}

export const backupService = {
  /**
   * Builds a complete JSON backup containing meal logs, profile, custom recipes, and settings.
   * Secret API keys are never included (and are stripped by storageService).
   */
  exportFullBackupJson() {
    const logs = foodHistoryService.loadAllLogs()
    const profile = storageService.get(PROFILE_KEY, null)
    const customRecipes = storageService.get(CUSTOM_RECIPES_KEY, [])
    const settings = storageService.get(SETTINGS_KEY, null)
    const exerciseLogs = exerciseHistoryService.loadAllLogs()
    const customExercises = exerciseHistoryService.loadCustomActivities()

    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'NutriSattva',
        version: 2,
        logs,
        profile,
        customRecipes: Array.isArray(customRecipes) ? customRecipes : [],
        settings,
        exerciseLogs,
        customExercises
      },
      null,
      2
    )
  },

  /**
   * Validates and imports a NutriSattva JSON backup (supports v1 history-only & v2 full backups).
   * @param {string} jsonText
   * @param {{ mode?: 'merge'|'replace', restoreProfile?: boolean }} [options]
   */
  importBackupJson(jsonText, options = {}) {
    let parsed
    try {
      parsed = JSON.parse(String(jsonText || ''))
    } catch {
      throw new Error('The selected file is not valid JSON.')
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid backup format.')
    }

    const hasRecognizedHeader = parsed.app === 'NutriSattva'
    const hasLogs = parsed.logs && typeof parsed.logs === 'object' && !Array.isArray(parsed.logs)
    const hasProfile = parsed.profile && typeof parsed.profile === 'object'
    const hasRecipes = Array.isArray(parsed.customRecipes)
    const hasExerciseLogs =
      parsed.exerciseLogs && typeof parsed.exerciseLogs === 'object' && !Array.isArray(parsed.exerciseLogs)

    if (!hasRecognizedHeader && !hasLogs && !hasProfile && !hasRecipes && !hasExerciseLogs) {
      throw new Error('This JSON file does not look like a NutriSattva backup.')
    }

    const mode = options.mode === 'replace' ? 'replace' : 'merge'
    const restoreProfile = options.restoreProfile !== false
    const incomingLogs = sanitizeLogsMap(parsed.logs)
    const incomingRecipes = Array.isArray(parsed.customRecipes)
      ? parsed.customRecipes.filter((r) => r && typeof r === 'object' && r.name && Array.isArray(r.ingredients))
      : []

    let daysImported = 0
    let entriesImported = 0

    if (mode === 'replace') {
      foodHistoryService.saveAllLogs(incomingLogs)
      daysImported = Object.keys(incomingLogs).length
      entriesImported = Object.values(incomingLogs).reduce((sum, arr) => sum + arr.length, 0)

      if (hasRecipes) {
        storageService.set(CUSTOM_RECIPES_KEY, incomingRecipes)
      }
    } else {
      const currentLogs = foodHistoryService.loadAllLogs()
      const mergedLogs = { ...currentLogs }

      for (const [dateKey, entries] of Object.entries(incomingLogs)) {
        const existing = Array.isArray(mergedLogs[dateKey]) ? mergedLogs[dateKey] : []
        const seenIds = new Set(existing.map((e) => e.id).filter(Boolean))
        const added = entries.filter((e) => !e.id || !seenIds.has(e.id))
        if (added.length > 0) {
          mergedLogs[dateKey] = [...existing, ...added]
          daysImported += 1
          entriesImported += added.length
        }
      }
      foodHistoryService.saveAllLogs(mergedLogs)

      if (incomingRecipes.length > 0) {
        const currentRecipes = storageService.get(CUSTOM_RECIPES_KEY, [])
        const seenRecipeIds = new Set(currentRecipes.map((r) => r.id).filter(Boolean))
        const mergedRecipes = [
          ...currentRecipes,
          ...incomingRecipes.filter((r) => !r.id || !seenRecipeIds.has(r.id))
        ]
        storageService.set(CUSTOM_RECIPES_KEY, mergedRecipes)
      }
    }

    let restoredProfile = false
    if (restoreProfile && hasProfile) {
      storageService.set(PROFILE_KEY, parsed.profile)
      restoredProfile = true
    }

    if (restoreProfile && parsed.settings && typeof parsed.settings === 'object') {
      storageService.set(SETTINGS_KEY, parsed.settings)
    }

    let exerciseEntriesImported = 0
    if (hasExerciseLogs) {
      if (mode === 'replace') {
        exerciseHistoryService.saveAllLogs(parsed.exerciseLogs)
        const restoredMap = exerciseHistoryService.loadAllLogs()
        exerciseEntriesImported = Object.values(restoredMap).reduce((s, arr) => s + arr.length, 0)
      } else {
        const currentEx = exerciseHistoryService.loadAllLogs()
        const mergedEx = { ...currentEx }
        for (const [dateKey, list] of Object.entries(parsed.exerciseLogs)) {
          if (!isValidDateKey(dateKey) || !Array.isArray(list)) continue
          const existing = Array.isArray(mergedEx[dateKey]) ? mergedEx[dateKey] : []
          const seenIds = new Set(existing.map((e) => e.id).filter(Boolean))
          const added = list.filter((e) => !e.id || !seenIds.has(e.id))
          if (added.length > 0) {
            mergedEx[dateKey] = [...existing, ...added]
            exerciseEntriesImported += added.length
          }
        }
        exerciseHistoryService.saveAllLogs(mergedEx)
      }
    }

    if (Array.isArray(parsed.customExercises) && parsed.customExercises.length > 0) {
      if (mode === 'replace') {
        exerciseHistoryService.saveCustomActivities(parsed.customExercises)
      } else {
        const curCustom = exerciseHistoryService.loadCustomActivities()
        const seen = new Set(curCustom.map((a) => a.id).filter(Boolean))
        const merged = [
          ...curCustom,
          ...parsed.customExercises.filter((a) => !a.id || !seen.has(a.id))
        ]
        exerciseHistoryService.saveCustomActivities(merged)
      }
    }

    return {
      mode,
      daysImported,
      entriesImported,
      recipesImported: incomingRecipes.length,
      exerciseEntriesImported,
      restoredProfile
    }
  }
}
