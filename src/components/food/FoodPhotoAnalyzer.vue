<script setup>
import { computed, ref } from 'vue'
import {
  analyzeFoodPhoto,
  matchIndianDishRecipe,
  prepareFoodImage
} from '@/services/geminiService'
import { calculateFromPer100g, calculateRecipeNutrition } from '@/services/nutritionCalculator'
import { searchUsdaFoods } from '@/services/usdaService'
import { useMealStore } from '@/stores/mealStore'
import { useSettingsStore } from '@/stores/settingsStore'

const props = defineProps({
  mealType: { type: String, required: true },
  dateKey: { type: String, required: true }
})

const emit = defineEmits(['logged'])

const mealStore = useMealStore()
const settingsStore = useSettingsStore()

const previewUrl = ref('')
const imagePayload = ref(null)
const mealHint = ref('')
const isAnalyzing = ref(false)
const analyzeError = ref('')
const mealSummary = ref('')
const identifiedItems = ref([])

const workerConfigured = computed(() => Boolean((settingsStore.settings.workerUrl || '').trim()))

async function onFileSelected(event) {
  const file = event.target.files?.[0]
  if (!file) return
  analyzeError.value = ''
  identifiedItems.value = []
  mealSummary.value = ''

  try {
    const prepared = await prepareFoodImage(file)
    previewUrl.value = prepared.previewUrl
    imagePayload.value = {
      base64: prepared.base64,
      mimeType: prepared.mimeType
    }
  } catch (err) {
    analyzeError.value = err.message
  }
}

function hydrateIdentifiedItem(aiItem) {
  const matchedRecipe = matchIndianDishRecipe(aiItem.name, mealStore.customRecipes)

  const baseGramsPerUnit = (Number(aiItem.estimatedGrams) || 100) / (Number(aiItem.quantity) || 1)

  if (matchedRecipe) {
    const recipeCalc = calculateRecipeNutrition(
      matchedRecipe.ingredients,
      matchedRecipe.defaultServingGrams
    )
    const nutrition = calculateFromPer100g(recipeCalc.per100g, aiItem.estimatedGrams)
    return {
      ...aiItem,
      baseGramsPerUnit,
      selected: true,
      matchType: 'recipe',
      matchedName: matchedRecipe.name,
      per100g: recipeCalc.per100g,
      nutrition,
      sourceLabel: `Recipe (${recipeCalc.sources.join(', ')})`,
      sourceBadge: 'Recipe Calculated',
      usdaOptions: [],
      isSearchingUsda: false,
      usdaSearchError: ''
    }
  }

  return {
    ...aiItem,
    baseGramsPerUnit,
    selected: true,
    matchType: 'unmatched',
    matchedName: '',
    per100g: null,
    nutrition: null,
    sourceLabel: 'Pending USDA lookup or manual entry',
    sourceBadge: 'Needs Verification',
    usdaOptions: [],
    isSearchingUsda: false,
    usdaSearchError: ''
  }
}

async function runVisionAnalysis() {
  if (!imagePayload.value) return
  isAnalyzing.value = true
  analyzeError.value = ''
  identifiedItems.value = []

  try {
    const result = await analyzeFoodPhoto({
      imageBase64: imagePayload.value.base64,
      mimeType: imagePayload.value.mimeType,
      hintText: mealHint.value,
      workerUrl: settingsStore.settings.workerUrl
    })

    mealSummary.value = result.mealSummary
    identifiedItems.value = result.items.map(hydrateIdentifiedItem)

    // Automatically look up USDA matches for items that didn't match a local Indian recipe
    for (const item of identifiedItems.value) {
      if (item.matchType === 'unmatched') {
        await findUsdaMatchForItem(item)
      }
    }
  } catch (err) {
    analyzeError.value = err.message || 'Could not analyze image.'
  } finally {
    isAnalyzing.value = false
  }
}

async function findUsdaMatchForItem(item) {
  item.isSearchingUsda = true
  item.usdaSearchError = ''
  try {
    const { foods } = await searchUsdaFoods(item.name, {
      workerUrl: settingsStore.settings.workerUrl,
      pageSize: 5
    })
    item.usdaOptions = foods
    if (foods.length > 0) {
      applyUsdaMatch(item, foods[0])
    }
  } catch (err) {
    item.usdaSearchError = err.message
  } finally {
    item.isSearchingUsda = false
  }
}

function applyUsdaMatch(item, usdaFood) {
  item.matchType = 'usda'
  item.matchedName = usdaFood.name
  item.per100g = usdaFood.per100g
  item.nutrition = calculateFromPer100g(usdaFood.per100g, item.estimatedGrams)
  item.sourceLabel = `USDA FDC #${usdaFood.fdcId}`
  item.sourceBadge = 'USDA Verified'
}

function recalculateItemWeight(item, rawWeight) {
  item.estimatedGrams = rawWeight
  const w = Number(rawWeight)
  if (!rawWeight || !Number.isFinite(w) || w <= 0) return
  const qty = Number(item.quantity) || 1
  item.baseGramsPerUnit = w / qty
  if (item.per100g) {
    item.nutrition = calculateFromPer100g(item.per100g, Math.round(w))
  }
}

function onQuantityChange(item, rawQty) {
  item.quantity = rawQty
  const safeQty = Number(rawQty)
  if (!rawQty || !Number.isFinite(safeQty) || safeQty <= 0) return

  const unitGrams = Number(item.baseGramsPerUnit) || 100
  const nextGrams = Math.max(1, Math.round(unitGrams * safeQty))
  item.estimatedGrams = nextGrams
  if (item.per100g) {
    item.nutrition = calculateFromPer100g(item.per100g, nextGrams)
  }
}

function enableManualFallback(item) {
  item.matchType = 'manual'
  item.per100g = null
  item.nutrition = item.nutrition || {
    calories: 120,
    protein: 4,
    carbs: 18,
    fat: 3,
    fibre: 2,
    sugar: 1,
    sodium: 120,
    calcium: 20,
    iron: 0.5,
    vitaminC: 2,
    potassium: 150
  }
  item.sourceBadge = 'User Adjusted'
  item.sourceLabel = 'Manual User Entry'
}

const readyToLogCount = computed(
  () => identifiedItems.value.filter((i) => i.selected && i.nutrition).length
)

function logVerifiedItems() {
  let loggedCount = 0
  for (const item of identifiedItems.value) {
    if (!item.selected || !item.nutrition) continue
    mealStore.addFoodEntry(
      {
        name: item.name,
        mealType: props.mealType,
        quantity: Number(item.quantity) || 1,
        unit: item.unit || 'serving',
        weightGrams: Number(item.estimatedGrams) || 100,
        per100g: item.per100g,
        nutrition: item.nutrition,
        sourceLabel: item.sourceLabel,
        sourceBadge: item.sourceBadge,
        isEstimated: true,
        portionEstimated: true,
        aiMeta: {
          confidence: item.confidence,
          possibleIngredients: item.possibleIngredients
        }
      },
      props.dateKey
    )
    loggedCount += 1
  }
  if (loggedCount > 0) {
    identifiedItems.value = []
    previewUrl.value = ''
    imagePayload.value = null
    emit('logged', `${loggedCount} food item(s)`)
  }
}
</script>

<template>
  <div class="card">
    <div class="flex-between flex-wrap mb-3">
      <div>
        <h3 style="font-size: 18px">AI Meal Photo Recognition (Gemini Flash)</h3>
        <p class="text-xs text-secondary mt-1">
          Identifies multiple dishes on your plate (e.g. 2 chapatis, dal, sabji, curd). Nutrition is always resolved via
          verified Indian recipes or USDA — never guessed by AI.
        </p>
      </div>
      <span class="badge" :class="workerConfigured ? 'badge-verified' : 'badge-estimated'">
        {{ workerConfigured ? 'Worker Connected' : 'Worker Not Configured' }}
      </span>
    </div>

    <div v-if="!workerConfigured" class="alert alert-warning mb-3">
      <strong>Cloudflare Worker Required for AI Vision</strong>
      <span>
        To keep your Gemini API key secure and never expose it in frontend JavaScript, AI photo requests route through a
        Cloudflare Worker proxy.
        Configure your Worker URL in <router-link to="/settings"
          style="text-decoration: underline; font-weight: 600">Settings</router-link> (or set
        <code>VITE_AI_WORKER_URL</code> locally), or use the Manual Search &amp; Indian Recipe tabs right beside this
        tab.
      </span>
    </div>

    <div class="upload-zone">
      <input id="food-photo-input" type="file" accept="image/*" class="file-input" @change="onFileSelected" />
      <label for="food-photo-input" class="upload-label">
        <input id="food-camera-input" type="file" accept="image/*" capture="environment" class="file-input"
          @change="onFileSelected" />
        <input id="food-photo-input" type="file" accept="image/*" class="file-input" @change="onFileSelected" />
        <div class="upload-label">
          <template v-if="!previewUrl">
            <strong>Choose or capture a food photograph</strong>
            <strong>Photograph or upload your meal</strong>
            <span class="text-xs text-muted mt-1">Supports JPEG, PNG, WebP (auto-resized in browser)</span>
          </template>
          <template v-else>
            <img :src="previewUrl" alt="Selected meal preview" class="preview-img" />
            <span class="text-xs text-secondary mt-2">Click to choose a different photo</span>
          </template>
      </label>
      <input id="food-camera-input" type="file" accept="image/*" capture="environment" class="file-input"
        @change="onFileSelected" />
      <input id="food-photo-input" type="file" accept="image/*" class="file-input" @change="onFileSelected" />
      <div class="upload-label">
        <template v-if="!previewUrl">
          <strong>Photograph or upload your meal</strong>
          <span class="text-xs text-muted mt-1">Supports JPEG, PNG, WebP (auto-resized in browser)</span>
        </template>
        <template v-else>
          <img :src="previewUrl" alt="Selected meal preview" class="preview-img" />
        </template>

        <div class="flex-row flex-wrap mt-3" style="justify-content: center">
          <label for="food-camera-input" class="btn btn-primary btn-sm" style="cursor: pointer">
            Take Photo (Camera)
          </label>
          <label for="food-photo-input" class="btn btn-outline btn-sm" style="cursor: pointer">
            {{ previewUrl ? 'Choose Another Image' : 'Choose from Gallery' }}
          </label>
          <div class="flex-row flex-wrap mt-3" style="justify-content: center">
            <label for="food-camera-input" class="btn btn-primary btn-sm" style="cursor: pointer">
              Take Photo (Camera)
            </label>
            <label for="food-photo-input" class="btn btn-outline btn-sm" style="cursor: pointer">
              {{ previewUrl ? 'Choose Another Image' : 'Choose from Gallery' }}
            </label>
          </div>
        </div>
      </div>
    </div>

    <div class="grid-2 mt-3" style="align-items: end">
      <div class="form-group">
        <label class="form-label">Optional Context Hint (improves Indian dish accuracy)</label>
        <input v-model="mealHint" type="text" class="form-input"
          placeholder="e.g. Homemade lunch thali: wheat chapati, turai sabji, dal, curd" />
      </div>
      <button type="button" class="btn btn-primary" :disabled="!imagePayload || isAnalyzing || !workerConfigured"
        @click="runVisionAnalysis">
        {{ isAnalyzing ? 'Analyzing Plate...' : 'Identify Foods with Gemini' }}
      </button>
    </div>

    <div v-if="analyzeError" class="alert alert-danger mt-3">
      {{ analyzeError }}
    </div>

    <!-- Verification & Review List -->
    <div v-if="identifiedItems.length > 0" class="mt-4">
      <div class="alert alert-info mb-3">
        <strong>Verify Before Saving</strong>
        <span>
          {{ mealSummary || 'AI identified the dishes below.' }}
          Portion sizes and ingredients from photographs are estimates — adjust quantities or gram weights before
          logging.
        </span>
      </div>

      <div class="identified-list">
        <div v-for="item in identifiedItems" :key="item.tempId" class="identified-card">
          <div class="flex-between flex-wrap">
            <label class="flex-row" style="cursor: pointer">
              <input v-model="item.selected" type="checkbox" />
              <input v-model="item.name" type="text" class="form-input" style="font-weight: 600; width: 220px" />
            </label>
            <div class="flex-row flex-wrap">
              <span class="badge badge-estimated">Confidence: {{ item.confidence }}</span>
              <span class="badge" :class="item.sourceBadge === 'USDA Verified'
                ? 'badge-verified'
                : item.sourceBadge === 'Recipe Calculated'
                  ? 'badge-recipe'
                  : 'badge-estimated'
                ">
                {{ item.sourceBadge }}
              </span>
              <!-- Verification & Review List -->
              <div v-if="identifiedItems.length > 0" class="mt-4">
                <div class="alert alert-info mb-3">
                  <strong>Verify Before Saving</strong>
                  <span>
                    {{ mealSummary || 'AI identified the dishes below.' }}
                    Portion sizes and ingredients from photographs are estimates — adjust quantities or gram weights
                    before
                    logging.
                  </span>
                </div>

                <div class="identified-list">
                  <div v-for="item in identifiedItems" :key="item.tempId" class="identified-card">
                    <div class="flex-between flex-wrap">
                      <label class="flex-row" style="cursor: pointer; flex: 1; min-width: 0">
                        <input v-model="item.selected" type="checkbox" />
                        <input v-model="item.name" type="text" class="form-input"
                          style="font-weight: 600; min-width: 0; flex: 1" />
                      </label>
                      <div class="flex-row flex-wrap">
                        <span class="badge badge-estimated">Confidence: {{ item.confidence }}</span>
                        <span class="badge" :class="item.sourceBadge === 'USDA Verified'
                          ? 'badge-verified'
                          : item.sourceBadge === 'Recipe Calculated'
                            ? 'badge-recipe'
                            : 'badge-estimated'
                          ">
                          {{ item.sourceBadge }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="grid-3 mt-3" style="gap: 10px">
                    <div class="form-group">
                      <label class="form-label">Quantity</label>
                      <input :value="item.quantity" type="number" min="0.25" step="0.25" class="form-input"
                        @input="onQuantityChange(item, $event.target.value)" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Serving Unit</label>
                      <input v-model="item.unit" type="text" class="form-input" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Estimated Weight (g)</label>
                      <input :value="item.estimatedGrams" type="number" min="5" class="form-input"
                        @input="recalculateItemWeight(item, $event.target.value)" />
                    </div>
                  </div>

                  <div v-if="item.possibleIngredients.length" class="text-xs text-muted mt-2">
                    Possible ingredients: {{ item.possibleIngredients.join(', ') }}
                  </div>

                  <!-- Matched nutrition summary -->
                  <div v-if="item.nutrition" class="card-soft mt-3">
                    <div class="flex-between flex-wrap">
                      <span class="text-xs text-secondary">
                        Matched: <strong>{{ item.matchedName || item.name }}</strong> ({{ item.sourceLabel }})
                      </span>
                      <strong style="color: var(--green-700)">{{ item.nutrition.calories }} kcal</strong>
                    </div>
                    <div class="text-xs text-secondary mt-1">
                      P {{ item.nutrition.protein }}g • C {{ item.nutrition.carbs }}g •
                      F {{ item.nutrition.fat }}g • Fibre {{ item.nutrition.fibre }}g
                    </div>

                    <div v-if="item.matchType === 'manual'" class="grid-4 mt-2" style="gap: 8px">
                      <input v-model.number="item.nutrition.calories" type="number" class="form-input"
                        placeholder="kcal" />
                      <input v-model.number="item.nutrition.protein" type="number" step="0.1" class="form-input"
                        placeholder="Protein" />
                      <input v-model.number="item.nutrition.carbs" type="number" step="0.1" class="form-input"
                        placeholder="Carbs" />
                      <input v-model.number="item.nutrition.fat" type="number" step="0.1" class="form-input"
                        placeholder="Fat" />
                    </div>
                  </div>

                  <!-- Match actions -->
                  <div class="flex-row flex-wrap mt-2">
                    <button type="button" class="btn btn-outline btn-sm" :disabled="item.isSearchingUsda"
                      @click="findUsdaMatchForItem(item)">
                      {{ item.isSearchingUsda ? 'Searching USDA...' : 'Search USDA Match' }}
                    </button>
                    <select v-if="item.usdaOptions.length" class="form-select" style="width: auto; max-width: 280px"
                      @change="applyUsdaMatch(item, item.usdaOptions[$event.target.selectedIndex])">
                      <option v-for="opt in item.usdaOptions" :key="opt.fdcId">
                        {{ opt.name }} ({{ opt.per100g.calories }} kcal/100g)
                      </option>
                    </select>
                    <button type="button" class="btn btn-secondary btn-sm" @click="enableManualFallback(item)">
                      Manual Correction
                    </button>
                  </div>
                  <div v-if="item.usdaSearchError" class="text-xs mt-1" style="color: var(--color-danger)">
                    {{ item.usdaSearchError }}
                  </div>
                </div>
              </div>

              <div class="flex-between mt-4">
                <span class="text-sm text-secondary">
                  {{ readyToLogCount }} verified item(s) ready to log
                </span>
                <button type="button" class="btn btn-primary" :disabled="readyToLogCount === 0"
                  @click="logVerifiedItems">
                  Log Verified Items to Meal
                </button>
              </div>
            </div>
          </div>
</template>

      <style scoped>
      .upload-zone {
        border: 2px dashed var(--border-strong);
        border-radius: var(--radius-md);
        background: var(--bg-canvas);
        transition: border-color 0.15s ease;
      }

      .upload-zone:hover {
        border-color: var(--green-500);
      }

      .file-input {
        display: none;
      }

      .upload-label {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px 16px;
        cursor: pointer;
        text-align: center;
      }

      .preview-img {
        max-height: 220px;
        max-width: 100%;
        border-radius: var(--radius-sm);
        object-fit: cover;
      }

      .identified-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .identified-card {
        padding: 14px;
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-md);
        background: var(--bg-canvas);
      }







    </style>