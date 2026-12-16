import { storageService } from './storageService.js'
import { sumMealEntries } from './nutritionCalculator.js'
import { getLastNDaysKeys, toLocalDateKey } from '../utils/dateUtils.js'

const LOGS_STORAGE_KEY = 'daily_logs'

export const MEAL_CATEGORIES = [
  { id: 'breakfast', label: 'Breakfast', icon: 'sunrise' },
  { id: 'morning_snack', label: 'Morning Snack', icon: 'apple' },
  { id: 'lunch', label: 'Lunch', icon: 'sun' },
  { id: 'evening_snack', label: 'Evening Snack', icon: 'coffee' },
  { id: 'dinner', label: 'Dinner', icon: 'moon' }
]

export const foodHistoryService = {
  loadAllLogs() {
    const raw = storageService.get(LOGS_STORAGE_KEY, {})
    return raw && typeof raw === 'object' ? raw : {}
  },

  saveAllLogs(logs) {
    return storageService.set(LOGS_STORAGE_KEY, logs)
  },

  getEntriesForDate(dateKey) {
    const logs = this.loadAllLogs()
    return Array.isArray(logs[dateKey]) ? logs[dateKey] : []
  },

  addEntry(dateKey, entry) {
    const logs = this.loadAllLogs()
    const current = Array.isArray(logs[dateKey]) ? logs[dateKey] : []
    const newEntry = {
      ...entry,
      id: entry.id || `entry_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      loggedAt: entry.loggedAt || new Date().toISOString()
    }
    logs[dateKey] = [...current, newEntry]
    this.saveAllLogs(logs)
    return logs[dateKey]
  },

  updateEntry(dateKey, entryId, patch) {
    const logs = this.loadAllLogs()
    const current = Array.isArray(logs[dateKey]) ? logs[dateKey] : []
    logs[dateKey] = current.map((item) => (item.id === entryId ? { ...item, ...patch } : item))
    this.saveAllLogs(logs)
    return logs[dateKey]
  },

  deleteEntry(dateKey, entryId) {
    const logs = this.loadAllLogs()
    const current = Array.isArray(logs[dateKey]) ? logs[dateKey] : []
    const filtered = current.filter((item) => item.id !== entryId)
    if (filtered.length === 0) {
      delete logs[dateKey]
    } else {
      logs[dateKey] = filtered
    }
    this.saveAllLogs(logs)
    return filtered
  },

  deleteDate(dateKey) {
    const logs = this.loadAllLogs()
    delete logs[dateKey]
    this.saveAllLogs(logs)
    return logs
  },

  clearAllHistory() {
    storageService.remove(LOGS_STORAGE_KEY)
  },

  getSortedDatesDesc() {
    const logs = this.loadAllLogs()
    return Object.keys(logs)
      .filter((k) => Array.isArray(logs[k]) && logs[k].length > 0)
      .sort((a, b) => (a < b ? 1 : -1))
  },

  /**
   * Computes daily totals and average stats across a window of N days.
   * Averages are computed over days that have logged meals (and also reports calendar span).
   */
  getPeriodSummary(days = 7, endDateKey = toLocalDateKey()) {
    const logs = this.loadAllLogs()
    const dateKeys = getLastNDaysKeys(days, endDateKey)

    const dailySeries = dateKeys.map((dateKey) => {
      const entries = Array.isArray(logs[dateKey]) ? logs[dateKey] : []
      const totals = sumMealEntries(entries)
      return {
        dateKey,
        entryCount: entries.length,
        ...totals
      }
    })

    const loggedDays = dailySeries.filter((d) => d.entryCount > 0)
    const divisor = loggedDays.length || 1

    const sum = loggedDays.reduce(
      (acc, d) => {
        acc.calories += d.calories
        acc.protein += d.protein
        acc.carbs += d.carbs
        acc.fat += d.fat
        acc.fibre += d.fibre
        return acc
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 }
    )

    return {
      windowDays: days,
      loggedDaysCount: loggedDays.length,
      dailySeries,
      averages: {
        calories: loggedDays.length ? Math.round(sum.calories / divisor) : 0,
        protein: loggedDays.length ? Math.round((sum.protein / divisor) * 10) / 10 : 0,
        carbs: loggedDays.length ? Math.round((sum.carbs / divisor) * 10) / 10 : 0,
        fat: loggedDays.length ? Math.round((sum.fat / divisor) * 10) / 10 : 0,
        fibre: loggedDays.length ? Math.round((sum.fibre / divisor) * 10) / 10 : 0
      }
    }
  },

  exportJsonString() {
    const logs = this.loadAllLogs()
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'NutriSattva',
        version: 1,
        logs
      },
      null,
      2
    )
  },

  exportCsvString() {
    const logs = this.loadAllLogs()
    const headers = [
      'Date',
      'Meal',
      'Food Name',
      'Quantity',
      'Unit',
      'Weight (g)',
      'Calories (kcal)',
      'Protein (g)',
      'Carbs (g)',
      'Fat (g)',
      'Fibre (g)',
      'Sugar (g)',
      'Sodium (mg)',
      'Source',
      'Estimated'
    ]
    const rows = [headers.join(',')]
    const dates = Object.keys(logs).sort()

    for (const dateKey of dates) {
      for (const entry of logs[dateKey] || []) {
        const n = entry.nutrition || {}
        const safe = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
        rows.push(
          [
            safe(dateKey),
            safe(entry.mealType),
            safe(entry.name),
            entry.quantity ?? 1,
            safe(entry.unit || 'serving'),
            entry.weightGrams ?? 0,
            n.calories ?? 0,
            n.protein ?? 0,
            n.carbs ?? 0,
            n.fat ?? 0,
            n.fibre ?? 0,
            n.sugar ?? 0,
            n.sodium ?? 0,
            safe(entry.sourceLabel || ''),
            entry.isEstimated ? 'Yes' : 'No'
          ].join(',')
        )
      }
    }
    return rows.join('\n')
  }
}
