<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FoodPhotoAnalyzer from '@/components/food/FoodPhotoAnalyzer.vue'
import IndianRecipeBuilder from '@/components/food/IndianRecipeBuilder.vue'
import { useFoodSearch } from '@/composables/useFoodSearch'
import { useToast } from '@/composables/useToast'
import { MEAL_CATEGORIES } from '@/services/foodHistoryService'
import { calculateFromPer100g } from '@/services/nutritionCalculator'
import { useMealStore } from '@/stores/mealStore'
import { useSettingsStore } from '@/stores/settingsStore'

const route = useRoute()
const router = useRouter()
const mealStore = useMealStore()
const settingsStore = useSettingsStore()
const { showToast: pushGlobalToast } = useToast()

const activeTab = ref('search') // 'search' | 'photo' | 'recipe' | 'manual'
const selectedMealType = ref(
  String(route.query.meal || settingsStore.settings.defaultMealCategory || 'lunch')
)

watch(
  () => route.query.meal,
  (val) => {
    if (val && MEAL_CATEGORIES.some((m) => m.id === val)) {
      selectedMealType.value = val
    }
  }
)

const {
  query,
  filteredIndianDishes,
  usdaResults,
  isSearchingUsda,
  usdaError,
  hasSearchedUsda,
  runUsdaSearch
} = useFoodSearch()

const editingRecipeDish = ref(null)
const selectedUsdaFood = ref(null)
const usdaQuantity = ref(1)
const usdaBaseServingGrams = ref(100)
const usdaWeightGrams = ref(100)
const dishQuantities = ref({})
const selectedCategory = ref('All')
const toastMessage = ref('')
const justAddedDishId = ref('')
let justAddedTimer = null

const currentMealGroup = computed(() => {
  return (
    mealStore.mealGroups.find((m) => m.id === selectedMealType.value) || {
      label: 'Meal',
      items: [],
      totals: { calories: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 }
    }
  )
})

// Aggregate already-logged quantities & calories by dish name in the active meal & across the whole day
const loggedInMealMap = computed(() => {
  const map = new Map()
  for (const entry of currentMealGroup.value.items) {
    const key = String(entry.name || '').trim().toLowerCase()
    const prev = map.get(key) || { count: 0, quantity: 0, calories: 0, unit: entry.unit || 'serving' }
    prev.count += 1
    prev.quantity = Math.round((prev.quantity + (Number(entry.quantity) || 1)) * 100) / 100
    prev.calories += Number(entry.nutrition?.calories) || 0
    map.set(key, prev)
  }
  return map
})

const loggedTodayMap = computed(() => {
  const map = new Map()
  for (const entry of mealStore.selectedDayEntries) {
    const key = String(entry.name || '').trim().toLowerCase()
    const prev = map.get(key) || { quantity: 0, calories: 0, unit: entry.unit || 'serving' }
    prev.quantity = Math.round((prev.quantity + (Number(entry.quantity) || 1)) * 100) / 100
    prev.calories += Number(entry.nutrition?.calories) || 0
    map.set(key, prev)
  }
  return map
})

function getDishLoggedInMeal(dishName) {
  return loggedInMealMap.value.get(String(dishName || '').trim().toLowerCase()) || null
}

function getDishLoggedToday(dishName) {
  return loggedTodayMap.value.get(String(dishName || '').trim().toLowerCase()) || null
}

const dishCategories = computed(() => {
  const cats = new Set(filteredIndianDishes.value.map((d) => d.category))
  return ['All', ...Array.from(cats)]
})

watch(dishCategories, (cats) => {
  if (!cats.includes(selectedCategory.value)) {
    selectedCategory.value = 'All'
  }
})

const categoryFilteredDishes = computed(() => {
  if (selectedCategory.value === 'All') return filteredIndianDishes.value
  return filteredIndianDishes.value.filter((d) => d.category === selectedCategory.value)
})

function getDishQty(dishId) {
  const val = dishQuantities.value[dishId]
  return val === undefined ? 1 : val
}

function setDishQty(dishId, rawVal) {
  dishQuantities.value[dishId] = rawVal
}

function stepDishQty(dishId, delta) {
  const current = Number(getDishQty(dishId)) || 1
  const next = Math.max(0.5, Math.round((current + delta) * 2) / 2)
  dishQuantities.value[dishId] = next
}

function getScaledDishNutrition(dish) {
  const qty = Math.max(0.25, Number(getDishQty(dish.id)) || 1)
  const scaledWeight = Math.round(dish.defaultServingGrams * qty)
  return {
    qty,
    weightGrams: scaledWeight,
    nutrition: calculateFromPer100g(dish.per100g, scaledWeight)
  }
}

// Packaged / manual entry form
const manualForm = ref({
  name: '',
  quantity: 1,
  unit: 'serving',
  weightGrams: 100,
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  fibre: 0,
  sugar: 0,
  sodium: 0
})

function showToast(label, calories = null) {
  const mealLabel = MEAL_CATEGORIES.find((m) => m.id === selectedMealType.value)?.label || 'meal'
  const calSuffix = calories !== null ? ` (${calories} kcal)` : ''
  toastMessage.value = `Logged "${label}"${calSuffix} to ${mealLabel}.`
  pushGlobalToast({
    title: `Added ${label}`,
    subtitle: `${calories !== null ? `${calories} kcal • ` : ''}Saved to ${mealLabel} (${mealStore.selectedDate})`,
    actionLabel: 'Dashboard',
    actionTo: '/'
  })
  setTimeout(() => {
    toastMessage.value = ''
  }, 4500)
}

function quickLogIndianDish(dish) {
  const { qty, weightGrams, nutrition } = getScaledDishNutrition(dish)
  mealStore.addFoodEntry(
    {
      name: dish.name,
      mealType: selectedMealType.value,
      quantity: qty,
      unit: dish.defaultServingUnit,
      weightGrams,
      per100g: dish.per100g,
      nutrition,
      sourceLabel: `Recipe (${dish.sources.join(', ')})`,
      sourceBadge: 'Recipe Calculated',
      isEstimated: false,
      portionEstimated: false
    },
    mealStore.selectedDate
  )
  justAddedDishId.value = dish.id
  if (justAddedTimer) clearTimeout(justAddedTimer)
  justAddedTimer = setTimeout(() => {
    justAddedDishId.value = ''
  }, 2200)
  showToast(`${qty} × ${dish.name}`, nutrition.calories)
}

function openRecipeInBuilder(dish) {
  editingRecipeDish.value = dish
  activeTab.value = 'recipe'
}

function selectUsdaItem(food) {
  selectedUsdaFood.value = food
  const baseGrams = food.servingSizeUnit === 'g' ? food.servingSize : 100
  usdaQuantity.value = 1
  usdaBaseServingGrams.value = baseGrams
  usdaWeightGrams.value = baseGrams
}

function onUsdaQtyInput(rawVal) {
  usdaQuantity.value = rawVal
  const num = Number(rawVal)
  if (rawVal && Number.isFinite(num) && num > 0) {
    usdaWeightGrams.value = Math.max(1, Math.round(usdaBaseServingGrams.value * num))
  }
}

const usdaPreviewNutrition = computed(() => {
  if (!selectedUsdaFood.value) return null
  return calculateFromPer100g(selectedUsdaFood.value.per100g, usdaWeightGrams.value)
})

function logSelectedUsdaFood() {
  if (!selectedUsdaFood.value || !usdaPreviewNutrition.value) return
  mealStore.addFoodEntry(
    {
      name: selectedUsdaFood.value.name,
      mealType: selectedMealType.value,
      quantity: Math.max(0.25, Number(usdaQuantity.value) || 1),
      unit: 'serving',
      weightGrams: Math.max(1, Math.round(Number(usdaWeightGrams.value) || 100)),
      per100g: selectedUsdaFood.value.per100g,
      nutrition: usdaPreviewNutrition.value,
      sourceLabel: `USDA FDC #${selectedUsdaFood.value.fdcId}`,
      sourceBadge: 'USDA Verified',
      isEstimated: false,
      portionEstimated: false
    },
    mealStore.selectedDate
  )
  showToast(selectedUsdaFood.value.name)
  selectedUsdaFood.value = null
}

function logManualEntry() {
  if (!manualForm.value.name.trim()) return
  mealStore.addFoodEntry(
    {
      name: manualForm.value.name.trim(),
      mealType: selectedMealType.value,
      quantity: Math.max(0.25, Number(manualForm.value.quantity) || 1),
      unit: manualForm.value.unit.trim() || 'serving',
      weightGrams: Math.max(1, Math.round(Number(manualForm.value.weightGrams) || 100)),
      nutrition: {
        calories: Math.max(0, Math.round(Number(manualForm.value.calories) || 0)),
        protein: Math.max(0, Number(manualForm.value.protein) || 0),
        carbs: Math.max(0, Number(manualForm.value.carbs) || 0),
        fat: Math.max(0, Number(manualForm.value.fat) || 0),
        fibre: Math.max(0, Number(manualForm.value.fibre) || 0),
        sugar: Math.max(0, Number(manualForm.value.sugar) || 0),
        sodium: Math.max(0, Number(manualForm.value.sodium) || 0),
        calcium: 0,
        iron: 0,
        vitaminC: 0,
        potassium: 0
      },
      sourceLabel: 'Manual Nutrition Label Entry',
      sourceBadge: 'User Adjusted',
      isEstimated: true,
      portionEstimated: false
    },
    mealStore.selectedDate
  )
  showToast(manualForm.value.name.trim())
  manualForm.value.name = ''
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Add Food</h1>
        <p class="page-subtitle">
          Log via AI food photo, verified Indian homemade recipes, USDA FoodData Central, or nutrition label.
        </p>
      </div>
      <button type="button" class="btn btn-outline" @click="router.push('/')">
        Back to Dashboard
      </button>
    </div>

    <div v-if="toastMessage" class="alert alert-success mb-4">
      <div class="flex-between flex-wrap">
        <strong>{{ toastMessage }}</strong>
        <router-link to="/" class="btn btn-primary btn-sm">View Dashboard</router-link>
      </div>
    </div>

    <!-- Meal & Date selector bar -->
    <div class="card mb-4">
      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Meal Category</label>
          <select v-model="selectedMealType" class="form-select">
            <option v-for="meal in MEAL_CATEGORIES" :key="meal.id" :value="meal.id">
              {{ meal.label }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Date</label>
          <input :value="mealStore.selectedDate" type="date" class="form-input"
            @change="mealStore.setSelectedDate($event.target.value)" />
        </div>
      </div>

      <!-- Mode Switcher Tabs -->
      <div class="tab-bar mt-4" role="tablist">
        <button type="button" class="tab-btn" :class="{ active: activeTab === 'search' }" @click="activeTab = 'search'">
          Search Indian &amp; USDA Foods
        </button>
        <button type="button" class="tab-btn" :class="{ active: activeTab === 'photo' }" @click="activeTab = 'photo'">
          AI Photo Recognition
        </button>
        <button type="button" class="tab-btn" :class="{ active: activeTab === 'recipe' }" @click="
          editingRecipeDish = null;
        activeTab = 'recipe'
          ">
          Indian Recipe Builder
        </button>
        <button type="button" class="tab-btn" :class="{ active: activeTab === 'manual' }" @click="activeTab = 'manual'">
          Manual Label Entry
        </button>
      </div>
    </div>

    <!-- Live Meal Summary Strip (Shows what is currently logged right here) -->
    <div class="card-soft mb-4">
      <div class="flex-between flex-wrap">
        <div>
          <strong style="font-size: 14px">
            Currently in {{ currentMealGroup.label }} ({{ mealStore.selectedDate }})
          </strong>
          <div class="text-xs text-secondary mt-1">
            {{ currentMealGroup.items.length }} {{ currentMealGroup.items.length === 1 ? 'item' : 'items' }} •
            <strong>{{ currentMealGroup.totals.calories }} kcal</strong> •
            P {{ currentMealGroup.totals.protein }}g • C {{ currentMealGroup.totals.carbs }}g •
            F {{ currentMealGroup.totals.fat }}g
          </div>
        </div>
        <router-link to="/" class="btn btn-outline btn-sm">Open Dashboard</router-link>
      </div>

      <div v-if="currentMealGroup.items.length > 0" class="logged-chips mt-3">
        <span v-for="entry in currentMealGroup.items" :key="entry.id" class="logged-chip">
          <span>
            <strong>{{ entry.quantity }} × {{ entry.name }}</strong>
            ({{ entry.nutrition?.calories || 0 }} kcal)
          </span>
          <button
            type="button"
            class="logged-chip-del"
            aria-label="Remove item"
            title="Remove"
            @click="mealStore.deleteFoodEntry(entry.id, mealStore.selectedDate)"
          >
            ×
          </button>
        </span>
      </div>
    </div>

    <!-- TAB 1: Search Indian Recipes + Live USDA Search -->
    <div v-if="activeTab === 'search'" class="grid">
      <div class="card">
        <form class="search-bar" @submit.prevent="runUsdaSearch()">
          <input v-model="query" type="search" class="form-input"
            placeholder="Search chapati, toor dal, banana, apple, mango, egg, oats..." />
          <button type="submit" class="btn btn-primary" :disabled="isSearchingUsda || !query.trim()">
            {{ isSearchingUsda ? 'Searching USDA...' : 'Search USDA' }}
          </button>
        </form>
        <p class="form-help mt-2">
          Indian homemade dishes below filter automatically as you type. Click <strong>Search USDA</strong> for live
          USDA FoodData Central results.
        </p>
      </div>

      <!-- Selected USDA food detail modal/panel -->
      <div v-if="selectedUsdaFood && usdaPreviewNutrition" class="card" style="border-color: var(--green-500)">
        <div class="flex-between flex-wrap mb-3">
          <div>
            <span class="badge badge-verified">USDA FoodData Central #{{ selectedUsdaFood.fdcId }}</span>
            <h3 class="mt-2" style="font-size: 18px">{{ selectedUsdaFood.name }}</h3>
            <p v-if="selectedUsdaFood.brandOwner" class="text-xs text-muted">{{ selectedUsdaFood.brandOwner }}</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" @click="selectedUsdaFood = null">Close</button>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Servings</label>
            <input :value="usdaQuantity" type="number" min="0.25" step="0.25" class="form-input"
              @input="onUsdaQtyInput($event.target.value)" />
          </div>
          <div class="form-group">
            <label class="form-label">Total Weight (grams)</label>
            <input v-model.number="usdaWeightGrams" type="number" min="1" class="form-input" />
          </div>
        </div>

        <div class="card-soft mt-3">
          <div class="grid-4" style="gap: 10px">
            <div>
              <div class="text-xs text-muted">Calories</div>
              <strong>{{ usdaPreviewNutrition.calories }} kcal</strong>
            </div>
            <div>
              <div class="text-xs text-muted">Protein</div>
              <strong>{{ usdaPreviewNutrition.protein }} g</strong>
            </div>
            <div>
              <div class="text-xs text-muted">Carbs</div>
              <strong>{{ usdaPreviewNutrition.carbs }} g</strong>
            </div>
            <div>
              <div class="text-xs text-muted">Fat / Fibre</div>
              <strong>{{ usdaPreviewNutrition.fat }}g / {{ usdaPreviewNutrition.fibre }}g</strong>
            </div>
          </div>
          <div class="text-xs text-secondary mt-2">
            Sugar {{ usdaPreviewNutrition.sugar }}g • Sodium {{ usdaPreviewNutrition.sodium }}mg •
            Calcium {{ usdaPreviewNutrition.calcium }}mg • Iron {{ usdaPreviewNutrition.iron }}mg •
            Vitamin C {{ usdaPreviewNutrition.vitaminC }}mg • Potassium {{ usdaPreviewNutrition.potassium }}mg
          </div>
        </div>

        <div class="mt-3" style="display: flex; justify-content: flex-end">
          <button type="button" class="btn btn-primary" @click="logSelectedUsdaFood">
            Add USDA Food to Meal
          </button>
        </div>
      </div>

      <!-- USDA Live Results -->
      <div v-if="hasSearchedUsda" class="card">
        <h3 class="mb-3" style="font-size: 17px">USDA FoodData Central Results</h3>
        <div v-if="usdaError" class="alert alert-danger">{{ usdaError }}</div>
        <div v-else-if="isSearchingUsda" class="text-sm text-muted">Fetching verified nutrition data from USDA...</div>
        <div v-else-if="usdaResults.length === 0" class="text-sm text-muted">
          No USDA entries matched "{{ query }}". Try a broader English ingredient name or build an Indian recipe!
        </div>
        <div v-else class="food-grid">
          <div v-for="food in usdaResults" :key="food.fdcId" class="food-option-card">
            <div>
              <div class="flex-between">
                <span class="badge badge-verified">USDA Verified</span>
                <span class="text-xs text-muted">{{ food.dataType }}</span>
              </div>
              <div style="font-weight: 600; margin-top: 6px">{{ food.name }}</div>
              <div class="text-xs text-secondary mt-1">
                Per 100g: {{ food.per100g.calories }} kcal • P {{ food.per100g.protein }}g •
                C {{ food.per100g.carbs }}g • F {{ food.per100g.fat }}g • Fibre {{ food.per100g.fibre }}g
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm mt-3" @click="selectUsdaItem(food)">
              Select &amp; Set Weight
            </button>
          </div>
        </div>
      </div>

      <!-- Quick Food Catalog (Indian Dishes, Eggs & Fruits) -->
      <div class="card">
        <div class="flex-between flex-wrap mb-3">
          <div>
            <h3 style="font-size: 17px">Quick Food Catalog — Indian Dishes, Eggs &amp; Fruits</h3>
            <p class="text-xs text-muted mt-1">
              Values computed dynamically from IFCT 2017 &amp; USDA ingredient weights. Adjust quantity or customize any
              recipe.
            </p>
          </div>
        </div>

        <div class="tab-bar mb-3">
          <button v-for="cat in dishCategories" :key="cat" type="button" class="tab-btn"
            style="padding: 6px 12px; font-size: 12px" :class="{ active: selectedCategory === cat }"
            @click="selectedCategory = cat">
            {{ cat }}
          </button>
        </div>

        <div v-if="categoryFilteredDishes.length === 0" class="text-sm text-muted">
          No matching food found locally. Click <strong>Search USDA</strong> above or switch to <strong>Indian Recipe
            Builder</strong>.
        </div>

        <div v-else class="food-grid">
          <div
            v-for="dish in categoryFilteredDishes"
            :key="dish.id"
            class="food-option-card"
            :class="{ 'is-logged': Boolean(getDishLoggedToday(dish.name)) }"
          >
            <div>
              <div class="flex-between">
                <span class="badge badge-recipe">Recipe Calculated</span>
                <span class="text-xs text-muted">{{ dish.category }}</span>
              </div>
              <div style="font-weight: 600; margin-top: 6px">{{ dish.name }}</div>
              <div v-if="getDishLoggedInMeal(dish.name)" class="mt-1">
                <span class="badge badge-verified">
                  ✓ In {{ currentMealGroup.label }}: {{ getDishLoggedInMeal(dish.name).quantity }} {{ getDishLoggedInMeal(dish.name).unit }} ({{ getDishLoggedInMeal(dish.name).calories }} kcal)
                </span>
              </div>
              <div v-else-if="getDishLoggedToday(dish.name)" class="mt-1">
                <span class="badge badge-verified">
                  ✓ Logged today: {{ getDishLoggedToday(dish.name).quantity }} {{ getDishLoggedToday(dish.name).unit }} ({{ getDishLoggedToday(dish.name).calories }} kcal)
                </span>
              </div>
              <div class="text-xs text-muted mt-1">
                {{ getScaledDishNutrition(dish).qty }} {{ dish.defaultServingUnit }} (~{{
                  getScaledDishNutrition(dish).weightGrams }}g)
              </div>
              <div class="text-xs text-secondary mt-2">
                <strong>{{ getScaledDishNutrition(dish).nutrition.calories }} kcal</strong> •
                P {{ getScaledDishNutrition(dish).nutrition.protein }}g •
                C {{ getScaledDishNutrition(dish).nutrition.carbs }}g •
                F {{ getScaledDishNutrition(dish).nutrition.fat }}g •
                Fibre {{ getScaledDishNutrition(dish).nutrition.fibre }}g
              </div>
            </div>

            <div class="mt-3" style="display: flex; flex-direction: column; gap: 8px">
              <div class="flex-between" style="gap: 6px">
                <span class="text-xs text-secondary">Qty ({{ dish.defaultServingUnit }}):</span>
                <div class="flex-row" style="gap: 4px">
                  <button type="button" class="btn btn-outline btn-sm" style="padding: 4px 9px"
                    @click="stepDishQty(dish.id, -0.5)">
                    −
                  </button>
                  <input :value="getDishQty(dish.id)" type="number" min="0.25" step="0.25" class="form-input"
                    style="width: 62px; padding: 4px 6px; text-align: center" :aria-label="`Quantity for ${dish.name}`"
                    @input="setDishQty(dish.id, $event.target.value)" />
                  <button type="button" class="btn btn-outline btn-sm" style="padding: 4px 9px"
                    @click="stepDishQty(dish.id, 1)">
                    +
                  </button>
                </div>
              </div>

              <div class="flex-row">
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="justAddedDishId === dish.id ? 'btn-secondary' : 'btn-primary'"
                  style="flex: 1"
                  @click="quickLogIndianDish(dish)"
                >
                  {{
                    justAddedDishId === dish.id
                      ? '✓ Added!'
                      : getDishLoggedInMeal(dish.name)
                        ? `+ Add Another (${getScaledDishNutrition(dish).qty})`
                        : `+ Log (${getScaledDishNutrition(dish).qty})`
                  }}
                </button>
                <button type="button" class="btn btn-outline btn-sm" @click="openRecipeInBuilder(dish)">
                  Customize
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: AI Photo Recognition -->
    <FoodPhotoAnalyzer v-else-if="activeTab === 'photo'" :meal-type="selectedMealType"
      :date-key="mealStore.selectedDate" @logged="showToast" />

    <!-- TAB 3: Indian Recipe Builder -->
    <IndianRecipeBuilder v-else-if="activeTab === 'recipe'" :initial-dish="editingRecipeDish"
      :meal-type="selectedMealType" :date-key="mealStore.selectedDate"
      @cancel="editingRecipeDish = null; activeTab = 'search'" @logged="showToast" />

    <!-- TAB 4: Manual Nutrition Label Entry -->
    <div v-else class="card">
      <h3 style="font-size: 18px">Manual Nutrition Entry</h3>
      <p class="text-xs text-secondary mt-1 mb-3">
        Enter exact nutrition facts from a food package label or your own verified measurement.
      </p>

      <form class="grid" @submit.prevent="logManualEntry">
        <div class="grid-3">
          <div class="form-group">
            <label class="form-label">Food Name *</label>
            <input v-model="manualForm.name" type="text" class="form-input" required
              placeholder="e.g. Roasted Makhana" />
          </div>
          <div class="form-group">
            <label class="form-label">Quantity &amp; Unit</label>
            <div class="flex-row">
              <input v-model.number="manualForm.quantity" type="number" min="0.25" step="0.25" class="form-input"
                style="width: 90px" />
              <input v-model="manualForm.unit" type="text" class="form-input" placeholder="bowl / pack" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Weight (g)</label>
            <input v-model.number="manualForm.weightGrams" type="number" min="1" class="form-input" />
          </div>
        </div>

        <div class="grid-4">
          <div class="form-group">
            <label class="form-label">Calories (kcal)</label>
            <input v-model.number="manualForm.calories" type="number" min="0" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Protein (g)</label>
            <input v-model.number="manualForm.protein" type="number" min="0" step="0.1" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Carbs (g)</label>
            <input v-model.number="manualForm.carbs" type="number" min="0" step="0.1" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Fat (g)</label>
            <input v-model.number="manualForm.fat" type="number" min="0" step="0.1" class="form-input" />
          </div>
        </div>

        <div class="grid-3">
          <div class="form-group">
            <label class="form-label">Dietary Fibre (g)</label>
            <input v-model.number="manualForm.fibre" type="number" min="0" step="0.1" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Sugar (g)</label>
            <input v-model.number="manualForm.sugar" type="number" min="0" step="0.1" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Sodium (mg)</label>
            <input v-model.number="manualForm.sodium" type="number" min="0" class="form-input" />
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end">
          <button type="submit" class="btn btn-primary">Add Food to Meal</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.tab-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tab-btn {
  padding: 9px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-soft);
  background: var(--bg-canvas);
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.tab-btn.active {
  background: var(--green-600);
  color: #ffffff;
  border-color: var(--green-600);
}

.search-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.search-bar .form-input {
  flex: 1 1 180px;
  min-width: 0;
  width: 100%;
}

.food-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
  gap: 12px;
}

.food-option-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-soft);
  background: var(--bg-canvas);
}

.food-option-card.is-logged {
  border-color: var(--green-500);
  background: var(--green-50);
}

.logged-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.logged-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface);
  border: 1px solid var(--green-200);
  font-size: 12px;
  color: var(--text-primary);
}

.logged-chip-del {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 0 2px;
}

.logged-chip-del:hover {
  color: var(--color-danger);
}
</style>
