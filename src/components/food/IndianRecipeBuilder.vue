<script setup>
import { computed, ref, watch } from 'vue'
import { INGREDIENT_LIST, INDIAN_INGREDIENTS } from '@/data/indianIngredients'
import { calculateRecipeNutrition } from '@/services/nutritionCalculator'
import { useMealStore } from '@/stores/mealStore'

const props = defineProps({
  initialDish: { type: Object, default: null },
  mealType: { type: String, required: true },
  dateKey: { type: String, required: true }
})

const emit = defineEmits(['logged', 'cancel'])

const mealStore = useMealStore()

const dishName = ref('')
const servingUnit = ref('bowl (katori)')
const servingCount = ref(1)
const cookedWeightGrams = ref(180)
const saveAsCustom = ref(false)
const selectedIngredientId = ref('toor_dal_raw')
const newIngredientGrams = ref(30)
const ingredients = ref([])

function loadFromDish(dish) {
  if (!dish) {
    dishName.value = 'My Homemade Dish'
    servingUnit.value = 'bowl (katori)'
    servingCount.value = 1
    cookedWeightGrams.value = 180
    ingredients.value = [
      { ingredientId: 'toor_dal_raw', grams: 30 },
      { ingredientId: 'onion', grams: 20 },
      { ingredientId: 'tomato', grams: 25 },
      { ingredientId: 'ghee', grams: 3 }
    ]
    return
  }
  dishName.value = dish.name
  servingUnit.value = dish.defaultServingUnit || 'serving'
  servingCount.value = 1
  cookedWeightGrams.value = dish.defaultServingGrams || 150
  ingredients.value = (dish.ingredients || []).map((i) => ({ ...i }))
}

watch(
  () => props.initialDish,
  (val) => loadFromDish(val),
  { immediate: true }
)

const computedRecipe = computed(() =>
  calculateRecipeNutrition(ingredients.value, cookedWeightGrams.value)
)

const scaledNutrition = computed(() => {
  const qty = Math.max(0.25, Number(servingCount.value) || 1)
  const base = computedRecipe.value.totals
  const out = {}
  for (const [k, v] of Object.entries(base)) {
    out[k] =
      k === 'calories' || k === 'sodium' || k === 'calcium' || k === 'potassium'
        ? Math.round(v * qty)
        : Math.round(v * qty * 10) / 10
  }
  return out
})

function addIngredient() {
  const grams = Math.max(0.5, Number(newIngredientGrams.value) || 10)
  const existing = ingredients.value.find((i) => i.ingredientId === selectedIngredientId.value)
  if (existing) {
    existing.grams = Math.round((existing.grams + grams) * 10) / 10
  } else {
    ingredients.value.push({
      ingredientId: selectedIngredientId.value,
      grams
    })
  }
}

function removeIngredient(idx) {
  ingredients.value.splice(idx, 1)
}

function getIngredientLabel(item) {
  if (item.name) return item.name
  return INDIAN_INGREDIENTS[item.ingredientId]?.name || item.ingredientId
}

function getIngredientSource(item) {
  if (item.source) return item.source
  return INDIAN_INGREDIENTS[item.ingredientId]?.source || 'Verified'
}

function submitDish() {
  if (!dishName.value.trim() || ingredients.value.length === 0) return

  if (saveAsCustom.value) {
    mealStore.saveCustomRecipe({
      name: dishName.value.trim(),
      category: 'Custom Indian Recipes',
      aliases: [dishName.value.trim().toLowerCase()],
      defaultServingUnit: servingUnit.value.trim() || 'serving',
      defaultServingGrams: Math.max(10, Number(cookedWeightGrams.value) || 150),
      notes: 'Custom user recipe calculated from verified ingredients.',
      ingredients: ingredients.value.map((i) => ({ ...i }))
    })
  }

  const qty = Math.max(0.25, Number(servingCount.value) || 1)
  const weightGrams = Math.round((Number(cookedWeightGrams.value) || 150) * qty)

  mealStore.addFoodEntry(
    {
      name: dishName.value.trim(),
      mealType: props.mealType,
      quantity: qty,
      unit: servingUnit.value.trim() || 'serving',
      weightGrams,
      per100g: computedRecipe.value.per100g,
      nutrition: scaledNutrition.value,
      sourceLabel: `Recipe (${computedRecipe.value.sources.join(', ')})`,
      sourceBadge: 'Recipe Calculated',
      isEstimated: false,
      portionEstimated: false,
      ingredientsBreakdown: computedRecipe.value.breakdown
    },
    props.dateKey
  )

  emit('logged', dishName.value.trim())
}
</script>

<template>
  <div class="card">
    <div class="flex-between flex-wrap mb-3">
      <div>
        <h3 style="font-size: 18px">Indian Recipe Ingredient Calculator</h3>
        <p class="text-xs text-secondary mt-1">
          Nutrition is calculated live from verified IFCT 2017 (NIN) &amp; USDA ingredient tables. Adjust any quantity below.
        </p>
      </div>
      <button v-if="initialDish" type="button" class="btn btn-outline btn-sm" @click="emit('cancel')">
        Close Editor
      </button>
    </div>

    <div class="grid-3">
      <div class="form-group">
        <label class="form-label">Dish Name</label>
        <input v-model="dishName" type="text" class="form-input" placeholder="e.g. Homemade Toor Dal" />
      </div>
      <div class="form-group">
        <label class="form-label">Serving Unit</label>
        <input v-model="servingUnit" type="text" class="form-input" placeholder="e.g. bowl (katori)" />
      </div>
      <div class="grid-2" style="gap: 10px">
        <div class="form-group">
          <label class="form-label">Servings Logged</label>
          <input v-model.number="servingCount" type="number" min="0.25" step="0.25" class="form-input" />
        </div>
        <div class="form-group">
          <label class="form-label">1 Serving Weight (g)</label>
          <input v-model.number="cookedWeightGrams" type="number" min="10" class="form-input" />
        </div>
      </div>
    </div>

    <!-- Ingredient rows -->
    <div class="mt-4">
      <div class="form-label mb-2">Ingredients for 1 Serving (Raw / Prep Weights)</div>
      <div v-if="ingredients.length === 0" class="alert alert-warning">
        Add at least one ingredient to compute nutrition.
      </div>
      <div v-else class="ingredient-list">
        <div v-for="(item, idx) in ingredients" :key="idx" class="ingredient-row">
          <div style="flex: 1 1 160px; min-width: 0">
            <div style="font-weight: 600; font-size: 13.5px">{{ getIngredientLabel(item) }}</div>
            <div class="text-xs text-muted">Source: {{ getIngredientSource(item) }}</div>
          </div>
          <div class="flex-row" style="gap: 8px">
            <input
              v-model.number="item.grams"
              type="number"
              min="0.1"
              step="0.5"
              class="form-input"
              style="width: 92px"
              aria-label="Ingredient grams"
            />
            <span class="text-xs text-muted">g</span>
            <button type="button" class="btn btn-danger btn-sm" @click="removeIngredient(idx)">
              Remove
            </button>
          </div>
        </div>
      </div>

      <!-- Add ingredient bar -->
      <div class="add-ing-bar mt-3">
        <select v-model="selectedIngredientId" class="form-select" style="flex: 1 1 180px; min-width: 0; width: 100%">
          <option v-for="ing in INGREDIENT_LIST" :key="ing.id" :value="ing.id">
            {{ ing.name }} ({{ ing.source }})
          </option>
        </select>
        <input
          v-model.number="newIngredientGrams"
          type="number"
          min="0.5"
          step="1"
          class="form-input"
          style="width: 100px"
          placeholder="grams"
        />
        <button type="button" class="btn btn-secondary btn-sm" @click="addIngredient">
          + Add Ingredient
        </button>
      </div>
    </div>

    <!-- Live Calculated Nutrition Summary -->
    <div class="card-soft mt-4">
      <div class="flex-between flex-wrap">
        <strong style="font-size: 14px">
          Calculated Nutrition ({{ servingCount }} {{ servingUnit }})
        </strong>
        <span class="badge badge-recipe">Recipe Calculated</span>
      </div>
      <div class="grid-4 mt-3" style="gap: 10px">
        <div>
          <div class="text-xs text-muted">Calories</div>
          <strong>{{ scaledNutrition.calories }} kcal</strong>
        </div>
        <div>
          <div class="text-xs text-muted">Protein</div>
          <strong>{{ scaledNutrition.protein }} g</strong>
        </div>
        <div>
          <div class="text-xs text-muted">Carbs</div>
          <strong>{{ scaledNutrition.carbs }} g</strong>
        </div>
        <div>
          <div class="text-xs text-muted">Fat / Fibre</div>
          <strong>{{ scaledNutrition.fat }}g / {{ scaledNutrition.fibre }}g</strong>
        </div>
      </div>
      <div class="text-xs text-secondary mt-2">
        Micronutrients: Sugar {{ scaledNutrition.sugar }}g • Sodium {{ scaledNutrition.sodium }}mg •
        Calcium {{ scaledNutrition.calcium }}mg • Iron {{ scaledNutrition.iron }}mg •
        Vitamin C {{ scaledNutrition.vitaminC }}mg • Potassium {{ scaledNutrition.potassium }}mg
      </div>
    </div>

    <div class="flex-between flex-wrap mt-4">
      <label class="flex-row text-sm" style="cursor: pointer">
        <input v-model="saveAsCustom" type="checkbox" />
        <span>Save as reusable custom recipe</span>
      </label>

      <button
        type="button"
        class="btn btn-primary"
        :disabled="!dishName.trim() || ingredients.length === 0"
        @click="submitDish"
      >
        Add Dish to Meal
      </button>
    </div>
  </div>
</template>

<style scoped>
.ingredient-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ingredient-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  background: var(--bg-canvas);
  border: 1px solid var(--border-soft);
  border-radius: var(--radius-sm);
}

.add-ing-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
</style>
