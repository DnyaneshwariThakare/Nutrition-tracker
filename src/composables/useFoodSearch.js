import { computed, ref } from 'vue'
import { INDIAN_DISHES } from '@/data/indianDishes'
import { calculateRecipeNutrition } from '@/services/nutritionCalculator'
import { searchUsdaFoods } from '@/services/usdaService'
import { useMealStore } from '@/stores/mealStore'
import { useSettingsStore } from '@/stores/settingsStore'

export function useFoodSearch() {
  const mealStore = useMealStore()
  const settingsStore = useSettingsStore()

  const query = ref('')
  const usdaResults = ref([])
  const isSearchingUsda = ref(false)
  const usdaError = ref('')
  const hasSearchedUsda = ref(false)

  // Dynamically compute verified nutrition for all Indian & custom recipes
  const allIndianDishes = computed(() => {
    const combined = [...mealStore.customRecipes, ...INDIAN_DISHES]
    return combined.map((dish) => {
      const computed = calculateRecipeNutrition(dish.ingredients, dish.defaultServingGrams)
      return {
        ...dish,
        computedNutrition: computed.totals,
        per100g: computed.per100g,
        sources: computed.sources,
        breakdown: computed.breakdown
      }
    })
  })

  const filteredIndianDishes = computed(() => {
    const q = query.value.trim().toLowerCase()
    if (!q) return allIndianDishes.value
    return allIndianDishes.value.filter((dish) => {
      const haystack = [dish.name, dish.category, ...(dish.aliases || [])].join(' ').toLowerCase()
      return haystack.includes(q)
    })
  })

  async function runUsdaSearch(searchTerm = query.value) {
    const clean = String(searchTerm || '').trim()
    if (!clean) {
      usdaResults.value = []
      hasSearchedUsda.value = false
      return
    }
    isSearchingUsda.value = true
    usdaError.value = ''
    hasSearchedUsda.value = true
    try {
      const { foods } = await searchUsdaFoods(clean, {
        workerUrl: settingsStore.settings.workerUrl,
        pageSize: 12
      })
      usdaResults.value = foods
    } catch (err) {
      usdaError.value = err.message || 'Unable to reach USDA FoodData Central.'
      usdaResults.value = []
    } finally {
      isSearchingUsda.value = false
    }
  }

  return {
    query,
    allIndianDishes,
    filteredIndianDishes,
    usdaResults,
    isSearchingUsda,
    usdaError,
    hasSearchedUsda,
    runUsdaSearch
  }
}
