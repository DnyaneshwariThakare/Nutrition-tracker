import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { MEAL_CATEGORIES, foodHistoryService } from '@/services/foodHistoryService'
import { calculateFromPer100g, calculateRemaining, sumMealEntries } from '@/services/nutritionCalculator'
import { storageService } from '@/services/storageService'
import { toLocalDateKey } from '@/utils/dateUtils'
import { useProfileStore } from './profileStore'

const CUSTOM_RECIPES_KEY = 'custom_recipes'

export const useMealStore = defineStore('meals', () => {
  const profileStore = useProfileStore()

  const selectedDate = ref(toLocalDateKey())
  const allLogs = ref(foodHistoryService.loadAllLogs())
  const customRecipes = ref(storageService.get(CUSTOM_RECIPES_KEY, []))

  const selectedDayEntries = computed(() => {
    return Array.isArray(allLogs.value[selectedDate.value]) ? allLogs.value[selectedDate.value] : []
  })

  const dailyTotals = computed(() => sumMealEntries(selectedDayEntries.value))

  const progressSummary = computed(() =>
    calculateRemaining(profileStore.dailyTargets, dailyTotals.value)
  )

  const mealGroups = computed(() => {
    return MEAL_CATEGORIES.map((category) => {
      const items = selectedDayEntries.value.filter((e) => e.mealType === category.id)
      const totals = sumMealEntries(items)
      return {
        ...category,
        items,
        totals
      }
    })
  })

  const loggedDatesDesc = computed(() =>
    Object.keys(allLogs.value)
      .filter((k) => Array.isArray(allLogs.value[k]) && allLogs.value[k].length > 0)
      .sort((a, b) => (a < b ? 1 : -1))
  )

  function refreshLogs() {
    allLogs.value = foodHistoryService.loadAllLogs()
    customRecipes.value = storageService.get(CUSTOM_RECIPES_KEY, [])
  }

  function setSelectedDate(dateKey) {
    selectedDate.value = dateKey || toLocalDateKey()
  }

  function addFoodEntry(entry, dateKey = selectedDate.value) {
    foodHistoryService.addEntry(dateKey, entry)
    refreshLogs()
  }

  function updateFoodEntry(entryId, patch, dateKey = selectedDate.value) {
    foodHistoryService.updateEntry(dateKey, entryId, patch)
    refreshLogs()
  }

  function updateEntryQuantityAndWeight(entryId, newQuantity, newWeightGrams, dateKey = selectedDate.value) {
    const entries = allLogs.value[dateKey] || []
    const existing = entries.find((e) => e.id === entryId)
    if (!existing) return

    const safeQty = Math.max(0.25, Number(newQuantity) || 1)
    const safeWeight = Math.max(1, Number(newWeightGrams) || 1)

    let updatedNutrition = existing.nutrition
    if (existing.per100g) {
      updatedNutrition = calculateFromPer100g(existing.per100g, safeWeight)
    } else if (existing.weightGrams > 0) {
      const ratio = safeWeight / existing.weightGrams
      const scaled = {}
      for (const [k, v] of Object.entries(existing.nutrition || {})) {
        scaled[k] = k === 'calories' ? Math.round(v * ratio) : Math.round(v * ratio * 10) / 10
      }
      updatedNutrition = scaled
    }

    foodHistoryService.updateEntry(dateKey, entryId, {
      quantity: safeQty,
      weightGrams: Math.round(safeWeight),
      nutrition: updatedNutrition
    })
    refreshLogs()
  }

  function deleteFoodEntry(entryId, dateKey = selectedDate.value) {
    foodHistoryService.deleteEntry(dateKey, entryId)
    refreshLogs()
  }

  function deleteDayHistory(dateKey) {
    foodHistoryService.deleteDate(dateKey)
    refreshLogs()
  }

  function clearAllHistory() {
    foodHistoryService.clearAllHistory()
    refreshLogs()
  }

  function saveCustomRecipe(recipe) {
    const clean = {
      ...recipe,
      id: recipe.id || `custom_${Date.now()}`,
      isCustom: true
    }
    const existingIdx = customRecipes.value.findIndex((r) => r.id === clean.id)
    if (existingIdx >= 0) {
      customRecipes.value[existingIdx] = clean
    } else {
      customRecipes.value = [clean, ...customRecipes.value]
    }
    storageService.set(CUSTOM_RECIPES_KEY, customRecipes.value)
    return clean
  }

  function deleteCustomRecipe(recipeId) {
    customRecipes.value = customRecipes.value.filter((r) => r.id !== recipeId)
    storageService.set(CUSTOM_RECIPES_KEY, customRecipes.value)
  }

  function getPeriodSummary(days = 7, endDate = selectedDate.value) {
    // Re-read via reactive allLogs dependency so computed consumers stay reactive
    void allLogs.value
    return foodHistoryService.getPeriodSummary(days, endDate)
  }

  return {
    selectedDate,
    allLogs,
    customRecipes,
    selectedDayEntries,
    dailyTotals,
    progressSummary,
    mealGroups,
    loggedDatesDesc,
    setSelectedDate,
    addFoodEntry,
    updateFoodEntry,
    updateEntryQuantityAndWeight,
    deleteFoodEntry,
    deleteDayHistory,
    clearAllHistory,
    saveCustomRecipe,
    deleteCustomRecipe,
    getPeriodSummary
  }
})
