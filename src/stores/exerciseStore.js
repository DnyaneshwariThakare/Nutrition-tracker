import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { EXERCISE_ACTIVITIES } from '@/data/exerciseActivities'
import { summarizeExerciseSessions } from '@/services/exerciseCalculator'
import { exerciseHistoryService } from '@/services/exerciseHistoryService'
import { getLastNDaysKeys, parseDateKey, toLocalDateKey } from '@/utils/dateUtils'

export const useExerciseStore = defineStore('exercise', () => {
  const selectedDate = ref(toLocalDateKey())
  const logsByDate = ref(exerciseHistoryService.loadAllLogs())
  const customActivities = ref(exerciseHistoryService.loadCustomActivities())

  const allActivities = computed(() => [...customActivities.value, ...EXERCISE_ACTIVITIES])

  const selectedDaySessions = computed(() => {
    return Array.isArray(logsByDate.value[selectedDate.value])
      ? logsByDate.value[selectedDate.value]
      : []
  })

  const selectedDaySummary = computed(() => summarizeExerciseSessions(selectedDaySessions.value))

  function getSummaryForDate(dateKey) {
    const sessions = Array.isArray(logsByDate.value[dateKey]) ? logsByDate.value[dateKey] : []
    return summarizeExerciseSessions(sessions)
  }

  const weeklySummary = computed(() => {
    void logsByDate.value
    return exerciseHistoryService.getPeriodSummary(7, selectedDate.value)
  })

  const monthlySummary = computed(() => {
    void logsByDate.value
    return exerciseHistoryService.getPeriodSummary(30, selectedDate.value)
  })

  const allSessionsDesc = computed(() => {
    const list = []
    const dates = Object.keys(logsByDate.value).sort((a, b) => (a < b ? 1 : -1))
    for (const dateKey of dates) {
      const items = logsByDate.value[dateKey] || []
      // Most recently updated/created first within a day
      const sorted = [...items].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      list.push(...sorted)
    }
    return list
  })

  function reloadFromStorage() {
    logsByDate.value = exerciseHistoryService.loadAllLogs()
    customActivities.value = exerciseHistoryService.loadCustomActivities()
  }

  function setSelectedDate(dateKey) {
    selectedDate.value = dateKey || toLocalDateKey()
  }

  function shiftSelectedDate(deltaDays) {
    const current = parseDateKey(selectedDate.value)
    current.setDate(current.getDate() + deltaDays)
    setSelectedDate(toLocalDateKey(current))
  }

  function addSession(sessionInput) {
    const created = exerciseHistoryService.addSession(sessionInput)
    logsByDate.value = exerciseHistoryService.loadAllLogs()
    return created
  }

  function updateSession(originalDateKey, sessionId, patch) {
    const updated = exerciseHistoryService.updateSession(originalDateKey, sessionId, patch)
    logsByDate.value = exerciseHistoryService.loadAllLogs()
    return updated
  }

  function deleteSession(dateKey, sessionId) {
    exerciseHistoryService.deleteSession(dateKey, sessionId)
    logsByDate.value = exerciseHistoryService.loadAllLogs()
  }

  function addCustomActivity(input) {
    const created = exerciseHistoryService.addCustomActivity(input)
    customActivities.value = exerciseHistoryService.loadCustomActivities()
    return created
  }

  function deleteCustomActivity(activityId) {
    exerciseHistoryService.deleteCustomActivity(activityId)
    customActivities.value = exerciseHistoryService.loadCustomActivities()
  }

  function filterSessions({
    range = 'all',
    startDate = '',
    endDate = '',
    category = 'all',
    query = ''
  } = {}) {
    const todayKey = toLocalDateKey()
    const yesterdayDate = parseDateKey(todayKey)
    yesterdayDate.setDate(yesterdayDate.getDate() - 1)
    const yesterdayKey = toLocalDateKey(yesterdayDate)

    let allowedDates = null
    if (range === 'today') {
      allowedDates = new Set([todayKey])
    } else if (range === 'yesterday') {
      allowedDates = new Set([yesterdayKey])
    } else if (range === '7d') {
      allowedDates = new Set(getLastNDaysKeys(7, todayKey))
    } else if (range === '30d') {
      allowedDates = new Set(getLastNDaysKeys(30, todayKey))
    }

    const q = String(query || '').trim().toLowerCase()

    return allSessionsDesc.value.filter((session) => {
      if (allowedDates && !allowedDates.has(session.date)) return false
      if (range === 'custom') {
        if (startDate && session.date < startDate) return false
        if (endDate && session.date > endDate) return false
      }
      if (category !== 'all' && session.category !== category) return false
      if (q) {
        const hay = `${session.activityName} ${session.notes || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }

  return {
    selectedDate,
    logsByDate,
    customActivities,
    allActivities,
    selectedDaySessions,
    selectedDaySummary,
    weeklySummary,
    monthlySummary,
    allSessionsDesc,
    getSummaryForDate,
    reloadFromStorage,
    setSelectedDate,
    shiftSelectedDate,
    addSession,
    updateSession,
    deleteSession,
    addCustomActivity,
    deleteCustomActivity,
    filterSessions
  }
})
