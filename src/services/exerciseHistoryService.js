import { storageService } from './storageService.js'
import {
  MIN_MET_VALUE,
  MAX_MET_VALUE,
  calculateCaloriesBurned,
  summarizeExerciseSessions
} from './exerciseCalculator.js'
import { getLastNDaysKeys, toLocalDateKey } from '../utils/dateUtils.js'

const EXERCISE_LOGS_KEY = 'exercise_logs'
const CUSTOM_EXERCISES_KEY = 'custom_exercises'
const CURRENT_SCHEMA_VERSION = 1

function isValidDateKey(key) {
  return typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key)
}

function sanitizeSession(raw) {
  if (!raw || typeof raw !== 'object') return null
  if (!raw.activityName || !isValidDateKey(raw.date)) return null
  const durationMinutes = Number(raw.durationMinutes)
  const bodyWeightKg = Number(raw.bodyWeightKg)
  const metValue = Number(raw.metValue)
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) return null
  if (!Number.isFinite(bodyWeightKg) || bodyWeightKg <= 0) return null
  if (!Number.isFinite(metValue) || metValue <= 0) return null

  return {
    id: String(raw.id || `ex_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
    activityId: String(raw.activityId || ''),
    activityName: String(raw.activityName).trim(),
    category: String(raw.category || 'custom'),
    date: raw.date,
    durationMinutes: Math.round(durationMinutes),
    intensity: ['light', 'moderate', 'vigorous'].includes(raw.intensity)
      ? raw.intensity
      : 'moderate',
    bodyWeightKg: Math.round(bodyWeightKg * 10) / 10,
    metValue: Math.round(metValue * 100) / 100,
    caloriesBurned: Math.max(0, Math.round(Number(raw.caloriesBurned) || 0)),
    distanceKm:
      raw.distanceKm !== null && raw.distanceKm !== undefined && raw.distanceKm !== ''
        ? Math.max(0, Math.round(Number(raw.distanceKm) * 100) / 100)
        : null,
    steps:
      raw.steps !== null && raw.steps !== undefined && raw.steps !== ''
        ? Math.max(0, Math.round(Number(raw.steps)))
        : null,
    notes: String(raw.notes || '').trim(),
    isCustomActivity: Boolean(raw.isCustomActivity),
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString()
  }
}

function migrateAndSanitizeLogs(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {}
  }

  // Support both versioned envelope { version, logsByDate } and unversioned { 'YYYY-MM-DD': [...] }
  const candidateMap =
    raw.logsByDate && typeof raw.logsByDate === 'object' && !Array.isArray(raw.logsByDate)
      ? raw.logsByDate
      : raw

  const clean = {}
  for (const [dateKey, list] of Object.entries(candidateMap)) {
    if (!isValidDateKey(dateKey) || !Array.isArray(list)) continue
    const valid = list.map((item) => sanitizeSession({ ...item, date: dateKey })).filter(Boolean)
    if (valid.length > 0) {
      clean[dateKey] = valid
    }
  }
  return clean
}

function sanitizeCustomActivity(raw) {
  if (!raw || typeof raw !== 'object') return null
  const name = String(raw.name || '').trim()
  const metValue = Number(raw.metValue)
  if (!name || !Number.isFinite(metValue) || metValue < MIN_MET_VALUE || metValue > MAX_MET_VALUE) {
    return null
  }

  return {
    id: String(raw.id || `custom_ex_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`),
    name,
    category: String(raw.category || 'gym-strength'),
    metValue: Math.round(metValue * 100) / 100,
    supportsDistance: Boolean(raw.supportsDistance),
    supportsSteps: Boolean(raw.supportsSteps),
    defaultIntensity: 'moderate',
    metByIntensity: {
      light: Math.round(metValue * 100) / 100,
      moderate: Math.round(metValue * 100) / 100,
      vigorous: Math.round(metValue * 100) / 100
    },
    aliases: [name.toLowerCase()],
    description: String(raw.description || '').trim(),
    isCustom: true
  }
}

export const exerciseHistoryService = {
  loadAllLogs() {
    const raw = storageService.get(EXERCISE_LOGS_KEY, null)
    return migrateAndSanitizeLogs(raw)
  },

  saveAllLogs(logsByDate) {
    const sanitized = migrateAndSanitizeLogs(logsByDate)
    return storageService.set(EXERCISE_LOGS_KEY, {
      version: CURRENT_SCHEMA_VERSION,
      logsByDate: sanitized
    })
  },

  getSessionsForDate(dateKey) {
    const logs = this.loadAllLogs()
    return Array.isArray(logs[dateKey]) ? logs[dateKey] : []
  },

  addSession(sessionInput) {
    const dateKey = isValidDateKey(sessionInput.date) ? sessionInput.date : toLocalDateKey()
    const calc = calculateCaloriesBurned({
      metValue: sessionInput.metValue,
      bodyWeightKg: sessionInput.bodyWeightKg,
      durationMinutes: sessionInput.durationMinutes
    })

    if (!calc.valid) {
      throw new Error(calc.errors.join(' '))
    }

    const now = new Date().toISOString()
    const clean = sanitizeSession({
      ...sessionInput,
      date: dateKey,
      caloriesBurned: calc.caloriesBurned,
      createdAt: now,
      updatedAt: now
    })

    if (!clean) {
      throw new Error('Invalid exercise session data.')
    }

    const logs = this.loadAllLogs()
    const current = Array.isArray(logs[dateKey]) ? logs[dateKey] : []
    logs[dateKey] = [...current, clean]
    this.saveAllLogs(logs)
    return clean
  },

  updateSession(originalDateKey, sessionId, patch) {
    const logs = this.loadAllLogs()
    const existingList = Array.isArray(logs[originalDateKey]) ? logs[originalDateKey] : []
    const existing = existingList.find((s) => s.id === sessionId)
    if (!existing) {
      throw new Error('Exercise session not found.')
    }

    const nextDate = isValidDateKey(patch.date) ? patch.date : originalDateKey
    const nextMet = patch.metValue !== undefined ? Number(patch.metValue) : existing.metValue
    const nextWeight =
      patch.bodyWeightKg !== undefined ? Number(patch.bodyWeightKg) : existing.bodyWeightKg
    const nextDuration =
      patch.durationMinutes !== undefined
        ? Number(patch.durationMinutes)
        : existing.durationMinutes

    const calc = calculateCaloriesBurned({
      metValue: nextMet,
      bodyWeightKg: nextWeight,
      durationMinutes: nextDuration
    })

    if (!calc.valid) {
      throw new Error(calc.errors.join(' '))
    }

    const updated = sanitizeSession({
      ...existing,
      ...patch,
      id: existing.id,
      date: nextDate,
      metValue: nextMet,
      bodyWeightKg: nextWeight,
      durationMinutes: nextDuration,
      caloriesBurned: calc.caloriesBurned,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    })

    if (!updated) {
      throw new Error('Updated exercise session is invalid.')
    }

    // Remove from original date bucket if moved or updating in-place
    const remainingOld = existingList.filter((s) => s.id !== sessionId)
    if (remainingOld.length === 0) {
      delete logs[originalDateKey]
    } else {
      logs[originalDateKey] = remainingOld
    }

    const targetList = Array.isArray(logs[nextDate]) ? logs[nextDate] : []
    logs[nextDate] = [...targetList, updated]
    this.saveAllLogs(logs)
    return updated
  },

  deleteSession(dateKey, sessionId) {
    const logs = this.loadAllLogs()
    const current = Array.isArray(logs[dateKey]) ? logs[dateKey] : []
    const filtered = current.filter((s) => s.id !== sessionId)
    if (filtered.length === 0) {
      delete logs[dateKey]
    } else {
      logs[dateKey] = filtered
    }
    this.saveAllLogs(logs)
    return filtered
  },

  loadCustomActivities() {
    const raw = storageService.get(CUSTOM_EXERCISES_KEY, null)
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.activities) ? raw.activities : []
    return list.map(sanitizeCustomActivity).filter(Boolean)
  },

  saveCustomActivities(activities) {
    const clean = (activities || []).map(sanitizeCustomActivity).filter(Boolean)
    storageService.set(CUSTOM_EXERCISES_KEY, {
      version: CURRENT_SCHEMA_VERSION,
      activities: clean
    })
    return clean
  },

  addCustomActivity(input) {
    const clean = sanitizeCustomActivity(input)
    if (!clean) {
      throw new Error(
        `Please enter a valid activity name and MET value (${MIN_MET_VALUE}–${MAX_MET_VALUE}).`
      )
    }
    const existing = this.loadCustomActivities()
    const updated = [clean, ...existing]
    this.saveCustomActivities(updated)
    return clean
  },

  deleteCustomActivity(activityId) {
    const filtered = this.loadCustomActivities().filter((a) => a.id !== activityId)
    this.saveCustomActivities(filtered)
    return filtered
  },

  /**
   * Computes rolling N-day summary (default 7 days for weekly, 30 days for monthly).
   */
  getPeriodSummary(days = 7, endDateKey = toLocalDateKey()) {
    const logs = this.loadAllLogs()
    const dateKeys = getLastNDaysKeys(days, endDateKey)

    const activityCounts = new Map()
    const activityBreakdownMap = new Map()

    const dailySeries = dateKeys.map((dateKey) => {
      const sessions = Array.isArray(logs[dateKey]) ? logs[dateKey] : []
      const stats = summarizeExerciseSessions(sessions)

      for (const s of sessions) {
        activityCounts.set(s.activityName, (activityCounts.get(s.activityName) || 0) + 1)
        const prev = activityBreakdownMap.get(s.activityName) || {
          activityName: s.activityName,
          category: s.category,
          calories: 0,
          durationMinutes: 0,
          sessions: 0
        }
        prev.calories += s.caloriesBurned
        prev.durationMinutes += s.durationMinutes
        prev.sessions += 1
        activityBreakdownMap.set(s.activityName, prev)
      }

      return {
        dateKey,
        calories: stats.totalCalories,
        durationMinutes: stats.totalDurationMinutes,
        sessionCount: stats.sessionCount,
        distanceKm: stats.totalDistanceKm
      }
    })

    const activeDays = dailySeries.filter((d) => d.sessionCount > 0)
    const totalCalories = activeDays.reduce((acc, d) => acc + d.calories, 0)
    const totalDurationMinutes = activeDays.reduce((acc, d) => acc + d.durationMinutes, 0)
    const totalSessions = activeDays.reduce((acc, d) => acc + d.sessionCount, 0)
    const activeDaysCount = activeDays.length
    const averageCaloriesPerActiveDay = activeDaysCount
      ? Math.round(totalCalories / activeDaysCount)
      : 0
    const consistencyPercent = Math.round((activeDaysCount / Math.max(1, days)) * 100)

    let mostFrequentActivity = null
    let maxCount = 0
    for (const [name, count] of activityCounts.entries()) {
      if (count > maxCount) {
        maxCount = count
        mostFrequentActivity = { name, count }
      }
    }

    const activityBreakdown = Array.from(activityBreakdownMap.values()).sort(
      (a, b) => b.calories - a.calories
    )

    return {
      windowDays: days,
      totalCalories,
      totalDurationMinutes,
      totalSessions,
      activeDaysCount,
      averageCaloriesPerActiveDay,
      consistencyPercent,
      mostFrequentActivity,
      activityBreakdown,
      dailySeries
    }
  }
}
