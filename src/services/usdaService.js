import { emptyNutrients, roundNutrientMap } from './nutritionCalculator'

const DIRECT_USDA_BASE = 'https://api.nal.usda.gov/fdc/v1'

// USDA FoodData Central Nutrient IDs
// Reference: https://fdc.nal.usda.gov/api-guide.html
const USDA_NUTRIENT_MAP = {
  1008: 'calories', // Energy (kcal)
  2047: 'calories', // Energy (Atwater General Factors)
  2048: 'calories', // Energy (Atwater Specific Factors)
  1003: 'protein', // Protein (g)
  1005: 'carbs', // Carbohydrate, by difference (g)
  1004: 'fat', // Total lipid (fat) (g)
  1079: 'fibre', // Fiber, total dietary (g)
  2000: 'sugar', // Sugars, total including NLEA (g)
  1063: 'sugar', // Sugars, Total (g)
  1093: 'sodium', // Sodium, Na (mg)
  1087: 'calcium', // Calcium, Ca (mg)
  1089: 'iron', // Iron, Fe (mg)
  1162: 'vitaminC', // Vitamin C, total ascorbic acid (mg)
  1092: 'potassium' // Potassium, K (mg)
}

function getDirectUsdaKey() {
  return (import.meta?.env?.VITE_USDA_API_KEY || '').trim() || 'DEMO_KEY'
}

function normalizeFoodNutrients(foodNutrients = []) {
  const result = emptyNutrients()
  const assigned = new Set()

  for (const n of foodNutrients) {
    const id = n.nutrientId ?? n.nutrient?.id
    const number = Number(n.nutrientNumber ?? n.nutrient?.number)
    const unit = (n.unitName ?? n.nutrient?.unitName ?? '').toLowerCase()
    const amount = Number(n.value ?? n.amount)

    if (!Number.isFinite(amount)) continue

    let targetKey = USDA_NUTRIENT_MAP[id]
    if (!targetKey && number === 208 && unit === 'kcal') targetKey = 'calories'

    if (!targetKey) continue

    // Prefer Energy ID 1008 if multiple energy entries exist
    if (targetKey === 'calories' && assigned.has('calories') && id !== 1008) {
      continue
    }

    // Convert kJ to kcal if a food only reports kJ
    let normalizedValue = amount
    if (targetKey === 'calories' && unit === 'kj') {
      normalizedValue = amount / 4.184
    }

    result[targetKey] = normalizedValue
    assigned.add(targetKey)
  }

  return roundNutrientMap(result)
}

function normalizeUsdaFoodItem(food) {
  return {
    fdcId: food.fdcId,
    name: food.description || 'USDA Food Item',
    brandOwner: food.brandOwner || food.brandName || '',
    dataType: food.dataType || 'USDA',
    category: food.foodCategory || food.foodCategoryDescription || 'General',
    servingSize: Number(food.servingSize) || 100,
    servingSizeUnit: food.servingSizeUnit || 'g',
    householdServingText: food.householdServingFullText || '',
    per100g: normalizeFoodNutrients(food.foodNutrients || []),
    source: 'USDA FoodData Central',
    sourceBadge: 'USDA Verified'
  }
}

/**
 * Searches USDA FoodData Central via Cloudflare Worker (if configured) or direct HTTPS.
 * @param {string} query
 * @param {{ workerUrl?: string, pageSize?: number }} [options]
 */
export async function searchUsdaFoods(query, options = {}) {
  const cleanQuery = String(query || '').trim()
  if (!cleanQuery) return { foods: [], totalHits: 0 }

  const pageSize = options.pageSize || 12
  const workerBase = (options.workerUrl || '').trim().replace(/\/+$/, '')

  let url
  if (workerBase) {
    url = `${workerBase}/api/usda/search?query=${encodeURIComponent(cleanQuery)}&pageSize=${pageSize}`
  } else {
    const apiKey = getDirectUsdaKey()
    url = `${DIRECT_USDA_BASE}/foods/search?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(
      cleanQuery
    )}&pageSize=${pageSize}&dataType=Foundation,SR%20Legacy,Survey%20(FNDDS),Branded`
  }

  const response = await fetch(url)
  if (!response.ok) {
    const text = await response.text().catch(() => '')
    if (response.status === 429) {
      throw new Error(
        'USDA API rate limit reached (DEMO_KEY limit). Please configure a free USDA key or retry in a moment.'
      )
    }
    throw new Error(`USDA lookup failed (${response.status}): ${text || response.statusText}`)
  }

  const data = await response.json()
  const foods = Array.isArray(data.foods) ? data.foods.map(normalizeUsdaFoodItem) : []
  return {
    foods,
    totalHits: Number(data.totalHits) || foods.length
  }
}

/**
 * Fetches full nutrient details for a single USDA fdcId.
 * @param {number|string} fdcId
 * @param {{ workerUrl?: string }} [options]
 */
export async function getUsdaFoodDetails(fdcId, options = {}) {
  const workerBase = (options.workerUrl || '').trim().replace(/\/+$/, '')
  const url = workerBase
    ? `${workerBase}/api/usda/food/${encodeURIComponent(fdcId)}`
    : `${DIRECT_USDA_BASE}/food/${encodeURIComponent(fdcId)}?api_key=${encodeURIComponent(getDirectUsdaKey())}`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to fetch USDA food #${fdcId} (${response.status})`)
  }
  const data = await response.json()
  return normalizeUsdaFoodItem(data)
}
