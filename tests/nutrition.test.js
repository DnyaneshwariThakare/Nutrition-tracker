import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import {
  calculateBMR,
  calculateBMI,
  calculateRecommendedTargets
} from '../src/services/calorieCalculator.js'
import {
  calculateFromPer100g,
  calculateRecipeNutrition,
  calculateRemaining,
  sumMealEntries
} from '../src/services/nutritionCalculator.js'
import { INDIAN_INGREDIENTS } from '../src/data/indianIngredients.js'
import { INDIAN_DISHES } from '../src/data/indianDishes.js'
import { storageService } from '../src/services/storageService.js'
import { backupService } from '../src/services/backupService.js'

test('calculateBMR computes Mifflin-St Jeor accurately for male and female', () => {
  const maleBmr = calculateBMR({ age: 30, gender: 'male', heightCm: 175, weightKg: 70 })
  // 10*70 + 6.25*175 - 5*30 + 5 = 700 + 1093.75 - 150 + 5 = 1648.75 -> 1649
  assert.equal(maleBmr, 1649)

  const femaleBmr = calculateBMR({ age: 28, gender: 'female', heightCm: 162, weightKg: 60 })
  // 10*60 + 6.25*162 - 5*28 - 161 = 600 + 1012.5 - 140 - 161 = 1311.5 -> 1312
  assert.equal(femaleBmr, 1312)
})

test('calculateRecommendedTargets scales BMR by activity and goal', () => {
  const rec = calculateRecommendedTargets({
    age: 28,
    gender: 'female',
    heightCm: 162,
    weightKg: 60,
    activityLevel: 'light',
    goal: 'maintain'
  })
  // 1312 * 1.375 = 1804
  assert.equal(rec.bmr, 1312)
  assert.equal(rec.tdee, 1804)
  assert.equal(rec.calories, 1804)
  assert.ok(rec.protein > 0 && rec.carbs > 0 && rec.fat > 0 && rec.fibre >= 20)
})

test('calculateBMI classifies using Asian-Indian risk cutoffs', () => {
  const normal = calculateBMI(60, 165)
  assert.equal(normal.bmi, 22)
  assert.equal(normal.category, 'Normal (Asian Cutoff)')
})

test('calculateRecipeNutrition dynamically computes Indian dish nutrition from ingredients', () => {
  const chapati = INDIAN_DISHES.find((d) => d.id === 'chapati_roti')
  assert.ok(chapati)

  const result = calculateRecipeNutrition(chapati.ingredients, chapati.defaultServingGrams)
  // 30g whole_wheat_atta (320 kcal/100g = 96) + 1g ghee (900 kcal/100g = 9) = 105 kcal
  assert.equal(result.totals.calories, 105)
  assert.ok(result.totals.protein > 3)
  assert.ok(result.totals.fibre > 3)
  assert.ok(result.sources.includes('IFCT 2017 (NIN)'))
})

test('calculateFromPer100g scales nutrients accurately by gram weight', () => {
  const curd = INDIAN_INGREDIENTS.curd_dahi.per100g
  const bowl = calculateFromPer100g(curd, 150)
  // 61 * 1.5 = 91.5 -> 92 kcal
  assert.equal(bowl.calories, 92)
  assert.equal(bowl.protein, 5.3)
})

test('sumMealEntries and calculateRemaining match prompt example (1500 target, 750 consumed)', () => {
  const entries = [
    {
      nutrition: {
        calories: 400,
        protein: 18,
        carbs: 55,
        fat: 12,
        fibre: 8
      }
    },
    {
      nutrition: {
        calories: 350,
        protein: 12,
        carbs: 45,
        fat: 10,
        fibre: 6
      }
    }
  ]

  const consumed = sumMealEntries(entries)
  assert.equal(consumed.calories, 750)
  assert.equal(consumed.protein, 30)

  const remaining = calculateRemaining(
    { calories: 1500, protein: 75, carbs: 200, fat: 50, fibre: 25 },
    consumed
  )
  assert.equal(remaining.calories.target, 1500)
  assert.equal(remaining.calories.consumed, 750)
  assert.equal(remaining.calories.remaining, 750)
  assert.equal(remaining.calories.percent, 50)
})

test('storageService never persists forbidden secret keys like apiKey or geminiApiKey', () => {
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

  storageService.set('test_settings', {
    workerUrl: 'http://localhost:8787',
    apiKey: 'SHOULD_NOT_BE_SAVED',
    geminiApiKey: 'SHOULD_NOT_BE_SAVED'
  })

  const loaded = storageService.get('test_settings')
  assert.equal(loaded.workerUrl, 'http://localhost:8787')
  assert.equal(loaded.apiKey, undefined)
  assert.equal(loaded.geminiApiKey, undefined)
})

test('Android PWA manifest and PNG launcher icons are valid', () => {
  const manifestPath = path.resolve('public/manifest.webmanifest')
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

  assert.equal(manifest.display, 'standalone')
  assert.equal(manifest.start_url, './')
  assert.ok(Array.isArray(manifest.icons))

  const sizes = manifest.icons.map((i) => i.sizes)
  assert.ok(sizes.includes('192x192'))
  assert.ok(sizes.includes('512x512'))

  for (const icon of manifest.icons) {
    const iconFile = path.resolve('public', icon.src.replace(/^\.\//, ''))
    assert.ok(fs.existsSync(iconFile), `Missing icon file: ${icon.src}`)
  }

  assert.ok(fs.existsSync(path.resolve('public/sw.js')))
})

test('backupService exports full data and restores cleanly in replace and merge modes', () => {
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

  storageService.set('user_profile', { name: 'Asha', age: 29, weightKg: 58 })
  storageService.set('custom_recipes', [
    { id: 'r1', name: 'Sprouts Salad', ingredients: [{ ingredientId: 'onion', grams: 20 }] }
  ])
  storageService.set('daily_logs', {
    '2026-12-16': [
      { id: 'e1', name: 'Chapati', mealType: 'lunch', nutrition: { calories: 105 } }
    ]
  })

  const exported = backupService.exportFullBackupJson()
  const parsed = JSON.parse(exported)
  assert.equal(parsed.app, 'NutriSattva')
  assert.equal(parsed.profile.name, 'Asha')
  assert.equal(parsed.customRecipes.length, 1)

  // Simulate app reinstall (empty storage) and restore in replace mode
  memoryStore.clear()
  const restoreRes = backupService.importBackupJson(exported, { mode: 'replace' })
  assert.equal(restoreRes.daysImported, 1)
  assert.equal(restoreRes.entriesImported, 1)
  assert.equal(restoreRes.recipesImported, 1)
  assert.equal(restoreRes.restoredProfile, true)
  assert.equal(storageService.get('user_profile').name, 'Asha')

  // Merge mode deduplicates existing entry e1 and adds new entry e2
  const secondBackup = JSON.stringify({
    app: 'NutriSattva',
    logs: {
      '2026-12-16': [
        { id: 'e1', name: 'Chapati', mealType: 'lunch', nutrition: { calories: 105 } },
        { id: 'e2', name: 'Curd', mealType: 'lunch', nutrition: { calories: 92 } }
      ]
    }
  })
  const mergeRes = backupService.importBackupJson(secondBackup, { mode: 'merge' })
  assert.equal(mergeRes.entriesImported, 1)
  assert.equal(storageService.get('daily_logs')['2026-12-16'].length, 2)

  assert.throws(() => backupService.importBackupJson('{bad json'), /not valid JSON/i)
})
