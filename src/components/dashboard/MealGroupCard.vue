<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMealStore } from '@/stores/mealStore'

const props = defineProps({
  meal: { type: Object, required: true },
  dateKey: { type: String, required: true }
})

const router = useRouter()
const mealStore = useMealStore()

const editingId = ref(null)
const editForm = ref({
  name: '',
  quantity: 1,
  weightGrams: 100,
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  fibre: 0
})

function startEdit(entry) {
  editingId.value = entry.id
  editForm.value = {
    name: entry.name,
    quantity: entry.quantity || 1,
    weightGrams: entry.weightGrams || 100,
    calories: entry.nutrition?.calories || 0,
    protein: entry.nutrition?.protein || 0,
    carbs: entry.nutrition?.carbs || 0,
    fat: entry.nutrition?.fat || 0,
    fibre: entry.nutrition?.fibre || 0
  }
}

function onQuantityInput(entry, rawVal) {
  editForm.value.quantity = rawVal
  const numQty = Number(rawVal)
  if (!rawVal || !Number.isFinite(numQty) || numQty <= 0) return

  const unitWeight = (Number(entry.weightGrams) || 100) / (Number(entry.quantity) || 1)
  const nextWeight = Math.max(1, Math.round(unitWeight * numQty))
  recalculateNutritionForWeight(entry, nextWeight)
}

function onWeightInput(entry, rawVal) {
  editForm.value.weightGrams = rawVal
  const numWeight = Number(rawVal)
  if (!rawVal || !Number.isFinite(numWeight) || numWeight <= 0) return

  recalculateNutritionForWeight(entry, numWeight)
}

function recalculateNutritionForWeight(entry, safeWeight) {
  if (entry.per100g) {
    const ratio = safeWeight / 100
    editForm.value.calories = Math.round((entry.per100g.calories || 0) * ratio)
    editForm.value.protein = Math.round((entry.per100g.protein || 0) * ratio * 10) / 10
    editForm.value.carbs = Math.round((entry.per100g.carbs || 0) * ratio * 10) / 10
    editForm.value.fat = Math.round((entry.per100g.fat || 0) * ratio * 10) / 10
    editForm.value.fibre = Math.round((entry.per100g.fibre || 0) * ratio * 10) / 10
  } else if (entry.weightGrams > 0) {
    const ratio = safeWeight / entry.weightGrams
    editForm.value.calories = Math.round((entry.nutrition?.calories || 0) * ratio)
    editForm.value.protein = Math.round((entry.nutrition?.protein || 0) * ratio * 10) / 10
    editForm.value.carbs = Math.round((entry.nutrition?.carbs || 0) * ratio * 10) / 10
    editForm.value.fat = Math.round((entry.nutrition?.fat || 0) * ratio * 10) / 10
    editForm.value.fibre = Math.round((entry.nutrition?.fibre || 0) * ratio * 10) / 10
  }
  editForm.value.weightGrams = safeWeight
}

function onQuickQuantityStep(entry, delta) {
  const currentQty = Number(entry.quantity) || 1
  const nextQty = Math.max(0.5, Math.round((currentQty + delta) * 4) / 4)
  const unitWeight = (Number(entry.weightGrams) || 100) / currentQty
  const nextWeight = Math.max(5, Math.round(unitWeight * nextQty))
  mealStore.updateEntryQuantityAndWeight(entry.id, nextQty, nextWeight, props.dateKey)
}

function saveEdit(entry) {
  mealStore.updateFoodEntry(
    entry.id,
    {
      name: editForm.value.name.trim() || entry.name,
      quantity: Math.max(0.25, Number(editForm.value.quantity) || 1),
      weightGrams: Math.max(1, Math.round(Number(editForm.value.weightGrams) || 100)),
      nutrition: {
        ...(entry.nutrition || {}),
        calories: Math.max(0, Math.round(Number(editForm.value.calories) || 0)),
        protein: Math.max(0, Number(editForm.value.protein) || 0),
        carbs: Math.max(0, Number(editForm.value.carbs) || 0),
        fat: Math.max(0, Number(editForm.value.fat) || 0),
        fibre: Math.max(0, Number(editForm.value.fibre) || 0)
      },
      sourceBadge: 'User Adjusted',
      isEstimated: true
    },
    props.dateKey
  )
  editingId.value = null
}

function addToThisMeal() {
  router.push({ path: '/add-food', query: { meal: props.meal.id } })
}
</script>

<template>
  <div class="card meal-card">
    <div class="flex-between flex-wrap">
      <div>
        <h3 style="font-size: 16.5px">{{ meal.label }}</h3>
        <div class="text-xs text-muted mt-1">
          {{ meal.items.length }} {{ meal.items.length === 1 ? 'item' : 'items' }}
          <template v-if="meal.items.length">
            • P {{ meal.totals.protein }}g • C {{ meal.totals.carbs }}g • F {{ meal.totals.fat }}g • Fibre {{ meal.totals.fibre }}g
          </template>
        </div>
      </div>

      <div class="flex-row">
        <span style="font-weight: 700; font-size: 15px; color: var(--green-700)">
          {{ meal.totals.calories }} kcal
        </span>
        <button type="button" class="btn btn-secondary btn-sm" @click="addToThisMeal">
          + Add
        </button>
      </div>
    </div>

    <div v-if="meal.items.length === 0" class="meal-empty text-xs text-muted">
      No foods logged for {{ meal.label.toLowerCase() }}.
    </div>

    <div v-else class="meal-items">
      <div v-for="entry in meal.items" :key="entry.id" class="meal-item">
        <div v-if="editingId !== entry.id" class="meal-item-row">
          <div style="min-width: 0; flex: 1">
            <div class="flex-row flex-wrap" style="gap: 6px">
              <strong style="font-size: 14px">{{ entry.name }}</strong>
              <span
                class="badge"
                :class="
                  entry.sourceBadge === 'USDA Verified'
                    ? 'badge-verified'
                    : entry.sourceBadge === 'Recipe Calculated'
                      ? 'badge-recipe'
                      : entry.sourceBadge === 'User Adjusted'
                        ? 'badge-manual'
                        : 'badge-estimated'
                "
              >
                {{ entry.sourceBadge || 'Calculated' }}
              </span>
              <span v-if="entry.portionEstimated" class="badge badge-estimated">
                Portion Estimated
              </span>
            </div>
            <div class="text-xs text-secondary mt-1">
              {{ entry.quantity }} {{ entry.unit || 'serving' }} ({{ entry.weightGrams }}g) •
              {{ entry.nutrition?.calories || 0 }} kcal • P {{ entry.nutrition?.protein || 0 }}g •
              C {{ entry.nutrition?.carbs || 0 }}g • F {{ entry.nutrition?.fat || 0 }}g •
              Fibre {{ entry.nutrition?.fibre || 0 }}g
            </div>
          </div>

          <div class="flex-row" style="gap: 4px">
            <button
              type="button"
              class="btn btn-outline btn-sm"
              title="Decrease quantity by 1"
              @click="onQuickQuantityStep(entry, -1)"
            >
              −1
            </button>
            <button
              type="button"
              class="btn btn-outline btn-sm"
              title="Increase quantity by 1"
              @click="onQuickQuantityStep(entry, 1)"
            >
              +1
            </button>
            <button type="button" class="btn btn-outline btn-sm" @click="startEdit(entry)">
              Edit
            </button>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              @click="mealStore.deleteFoodEntry(entry.id, dateKey)"
            >
              Delete
            </button>
          </div>
        </div>

        <!-- Inline Edit / Manual Correction Form -->
        <div v-else class="edit-box">
          <div class="grid-2" style="gap: 10px">
            <div class="form-group">
              <label class="form-label">Food Name</label>
              <input v-model="editForm.name" type="text" class="form-input" />
            </div>
            <div class="grid-2" style="gap: 8px">
              <div class="form-group">
                <label class="form-label">Quantity</label>
                <input
                  :value="editForm.quantity"
                  type="number"
                  min="0.25"
                  step="0.25"
                  class="form-input"
                  @input="onQuantityInput(entry, $event.target.value)"
                />
              </div>
              <div class="form-group">
                <label class="form-label">Weight (g)</label>
                <input
                  :value="editForm.weightGrams"
                  type="number"
                  min="1"
                  class="form-input"
                  @input="onWeightInput(entry, $event.target.value)"
                />
              </div>
            </div>
          </div>

          <div class="grid-4 mt-2" style="gap: 8px">
            <div class="form-group">
              <label class="form-label">Calories (kcal)</label>
              <input v-model.number="editForm.calories" type="number" min="0" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">Protein (g)</label>
              <input v-model.number="editForm.protein" type="number" min="0" step="0.1" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">Carbs (g)</label>
              <input v-model.number="editForm.carbs" type="number" min="0" step="0.1" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">Fat (g)</label>
              <input v-model.number="editForm.fat" type="number" min="0" step="0.1" class="form-input" />
            </div>
          </div>
          <div class="flex-between mt-3">
            <div class="form-group" style="width: 140px">
              <label class="form-label">Fibre (g)</label>
              <input v-model.number="editForm.fibre" type="number" min="0" step="0.1" class="form-input" />
            </div>
            <div class="flex-row">
              <button type="button" class="btn btn-outline btn-sm" @click="editingId = null">Cancel</button>
              <button type="button" class="btn btn-primary btn-sm" @click="saveEdit(entry)">Save Changes</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.meal-card {
  padding: 16px 18px;
}

.meal-empty {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-canvas);
}

.meal-items {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.meal-item {
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: var(--bg-canvas);
  border: 1px solid var(--border-soft);
}

.meal-item-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.edit-box {
  padding: 4px;
}
</style>
