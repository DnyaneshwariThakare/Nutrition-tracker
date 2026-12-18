import test from 'node:test'
import assert from 'node:assert/strict'

import {
  EXERCISE_ACTIVITIES,
  EXERCISE_CATEGORIES
} from '../src/data/exerciseActivities.js'
import {
  calculateCaloriesBurned,
  calculateNetCalories,
  resolveActivityMet,
  summarizeExerciseSessions,
  validateExerciseInputs
} from '../src/services/exerciseCalculator.js'
import { exerciseHistoryService } from '../src/services/exerciseHistoryService.js'
import { foodHistoryService } from '../src/services/foodHistoryService.js'
import { storageService } from '../src/services/storageService.js'
import { backupService } from '../src/services/backupService.js'

function setupMockLocalStorage() {
  const memoryStore = new Map()
  globalThis.localStorage = {
    getItem: (k) => memoryStore.get(k) ?? null,
    setItem: (k, v) => memoryStore.set(k, v),
    removeItem: (k) => memoryStore.delete(k),
    get length() {
      return memoryStore.size
    },
    key: (i) => Array.from(memoryStore.keys())[i] ?? null
  }
  return memoryStore
}

test('EXERCISE_ACTIVITIES contains all 6 categories with zero duplicate activities', () => {
  assert.equal(EXERCISE_CATEGORIES.length, 6)
  const ids = new Set()
  const names = new Set()

  for (const act of EXERCISE_ACTIVITIES) {
    assert.ok(!ids.has(act.id), `Duplicate activity id: ${act.id}`)
    assert.ok(!names.has(act.name.toLowerCase()), `Duplicate activity name: ${act.name}`)
    ids.add(act.id)
    names.add(act.name.toLowerCase())
    assert.ok(act.metByIntensity.light > 0)
    assert.ok(act.metByIntensity.moderate >= act.metByIntensity.light)
    assert.ok(act.metByIntensity.vigorous >= act.metByIntensity.moderate)
  }
})

test('calculateCaloriesBurned matches exact MET formula (8 * 3.5 * 50 / 200 * 30 = 210 kcal)', () => {
  const running = EXERCISE_ACTIVITIES.find((a) => a.id === 'running')
  const moderateMet = resolveActivityMet(running, 'moderate')
  assert.equal(moderateMet, 8)

  const res = calculateCaloriesBurned({
    metValue: moderateMet,
    bodyWeightKg: 50,
    durationMinutes: 30
  })
  assert.equal(res.valid, true)
  assert.equal(res.caloriesBurned, 210)
})

test('calculateCaloriesBurned scales accurately across weights, durations, and intensities', () => {
  const cycling = EXERCISE_ACTIVITIES.find((a) => a.id === 'cycling')
  const light = calculateCaloriesBurned({
    metValue: resolveActivityMet(cycling, 'light'), // 4.0
    bodyWeightKg: 70,
    durationMinutes: 45
  })
  // 4.0 * 3.5 * 70 / 200 * 45 = 220.5 -> 221 kcal
  assert.equal(light.caloriesBurned, 221)

  const vigorous = calculateCaloriesBurned({
    metValue: resolveActivityMet(cycling, 'vigorous'), // 10.0
    bodyWeightKg: 70,
    durationMinutes: 45
  })
  // 10.0 * 3.5 * 70 / 200 * 45 = 551.25 -> 551 kcal
  assert.equal(vigorous.caloriesBurned, 551)
})

test('validateExerciseInputs rejects missing weight, zero/negative duration, and invalid values', () => {
  assert.equal(validateExerciseInputs({ bodyWeightKg: '', durationMinutes: 30, metValue: 5 }).valid, false)
  assert.equal(validateExerciseInputs({ bodyWeightKg: null, durationMinutes: 30, metValue: 5 }).valid, false)
  assert.equal(validateExerciseInputs({ bodyWeightKg: 60, durationMinutes: 0, metValue: 5 }).valid, false)
  assert.equal(validateExerciseInputs({ bodyWeightKg: 60, durationMinutes: -15, metValue: 5 }).valid, false)
  assert.equal(validateExerciseInputs({ bodyWeightKg: 5, durationMinutes: 30, metValue: 5 }).valid, false)
  assert.equal(validateExerciseInputs({ bodyWeightKg: 60, durationMinutes: 30, metValue: 40 }).valid, false)
})

test('exerciseHistoryService adds, edits, deletes, preserves historical weight, and summarizes periods', () => {
  setupMockLocalStorage()

  // Existing food log & profile weight must never be disturbed
  storageService.set('user_profile', { name: 'Riya', weightKg: 50 })
  foodHistoryService.addEntry('2026-12-17', {
    id: 'food_1',
    name: 'Chapati',
    mealType: 'lunch',
    nutrition: { calories: 1800, protein: 50, carbs: 220, fat: 50, fibre: 25 }
  })

  // Log multiple sessions on the same day
  const s1 = exerciseHistoryService.addSession({
    activityId: 'walking',
    activityName: 'Walking',
    category: 'walking-running',
    date: '2026-12-17',
    durationMinutes: 30,
    intensity: 'moderate',
    bodyWeightKg: 50,
    metValue: 3.5,
    distanceKm: 2.2
  })
  // 3.5 * 3.5 * 50 / 200 * 30 = 91.875 -> 92 kcal
  assert.equal(s1.caloriesBurned, 92)

  const s2 = exerciseHistoryService.addSession({
    activityId: 'running',
    activityName: 'Running',
    category: 'walking-running',
    date: '2026-12-17',
    durationMinutes: 30,
    intensity: 'moderate',
    bodyWeightKg: 50,
    metValue: 8,
    distanceKm: 4.0
  })
  assert.equal(s2.caloriesBurned, 210)

  // Previous date session
  exerciseHistoryService.addSession({
    activityId: 'general-yoga',
    activityName: 'General Yoga',
    category: 'yoga-meditation',
    date: '2026-12-15',
    durationMinutes: 40,
    intensity: 'light',
    bodyWeightKg: 50,
    metValue: 2.5
  })

  // Profile weight changes to 75 kg later — historical sessions MUST keep 50 kg and original calories
  storageService.set('user_profile', { name: 'Riya', weightKg: 75 })
  const dec17Before = exerciseHistoryService.getSessionsForDate('2026-12-17')
  assert.equal(dec17Before[0].bodyWeightKg, 50)
  assert.equal(dec17Before[0].caloriesBurned, 92)

  // Daily summary
  const dayStats = summarizeExerciseSessions(dec17Before)
  assert.equal(dayStats.sessionCount, 2)
  assert.equal(dayStats.totalCalories, 302)
  assert.equal(dayStats.totalDurationMinutes, 60)
  assert.equal(dayStats.totalDistanceKm, 6.2)

  // Nutrition dashboard net calories integration
  const net = calculateNetCalories(1800, 300)
  assert.equal(net.consumed, 1800)
  assert.equal(net.burned, 300)
  assert.equal(net.netCalories, 1500)

  // Edit session recalculates calories
  const updated = exerciseHistoryService.updateSession('2026-12-17', s1.id, {
    durationMinutes: 60
  })
  assert.equal(updated.caloriesBurned, 184) // 3.5 * 3.5 * 50 / 200 * 60 = 183.75 -> 184

  // Weekly & Monthly summaries
  const weekly = exerciseHistoryService.getPeriodSummary(7, '2026-12-17')
  assert.equal(weekly.activeDaysCount, 2)
  assert.equal(weekly.totalSessions, 3)

  const monthly = exerciseHistoryService.getPeriodSummary(30, '2026-12-17')
  assert.equal(monthly.activeDaysCount, 2)
  assert.ok(monthly.activityBreakdown.length >= 2)
  assert.ok(monthly.consistencyPercent > 0)

  // Delete session updates totals and never alters food logs
  exerciseHistoryService.deleteSession('2026-12-17', s1.id)
  assert.equal(exerciseHistoryService.getSessionsForDate('2026-12-17').length, 1)
  assert.equal(foodHistoryService.getEntriesForDate('2026-12-17').length, 1)
})

test('custom activities, corrupted localStorage resilience, and backup restore work offline', () => {
  const store = setupMockLocalStorage()

  // Corrupted storage should never crash
  store.set('nutrisattva_v1_exercise_logs', '{corrupted json')
  assert.deepEqual(exerciseHistoryService.loadAllLogs(), {})

  const custom = exerciseHistoryService.addCustomActivity({
    name: 'Mallakhamb',
    category: 'gym-strength',
    metValue: 6.5,
    description: 'Traditional pole gymnastics'
  })
  assert.equal(custom.isCustom, true)
  assert.equal(exerciseHistoryService.loadCustomActivities().length, 1)

  // Invalid MET rejected
  assert.throws(
    () => exerciseHistoryService.addCustomActivity({ name: 'Bad', metValue: 99 }),
    /MET/i
  )

  // Log custom activity & test full backup export/restore
  exerciseHistoryService.addSession({
    activityId: custom.id,
    activityName: custom.name,
    category: custom.category,
    date: '2026-12-17',
    durationMinutes: 20,
    intensity: 'moderate',
    bodyWeightKg: 60,
    metValue: custom.metValue,
    isCustomActivity: true
  })

  const backupJson = backupService.exportFullBackupJson()
  store.clear()

  const restored = backupService.importBackupJson(backupJson, { mode: 'replace' })
  assert.equal(restored.exerciseEntriesImported, 1)
  assert.equal(exerciseHistoryService.getSessionsForDate('2026-12-17').length, 1)
  assert.equal(exerciseHistoryService.loadCustomActivities().length, 1)
})
