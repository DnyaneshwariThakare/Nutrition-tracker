import { INDIAN_INGREDIENTS } from '../data/indianIngredients.js'

const NUTRIENT_KEYS = [
  'calories',
  'protein',
  'carbs',
  'fat',
  'fibre',
  'sugar',
  'sodium',
  'calcium',
  'iron',
  'vitaminC',
  'potassium'
]

export function emptyNutrients() {
  return {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fibre: 0,
    sugar: 0,
    sodium: 0,
    calcium: 0,
    iron: 0,
    vitaminC: 0,
    potassium: 0
  }
}

function roundNutrient(key, val) {
  const num = Number(val) || 0
  if (key === 'calories' || key === 'sodium' || key === 'calcium' || key === 'potassium') {
    return Math.round(num)
  }
  return Math.round(num * 10) / 10
}

export function roundNutrientMap(nutrients) {
  const out = emptyNutrients()
  for (const key of NUTRIENT_KEYS) {
    out[key] = roundNutrient(key, nutrients?.[key] || 0)
  }
  return out
}

/**
 * Computes nutrition for a given gram weight from verified per-100g data.
 * @param {object} per100g
 * @param {number} grams
 */
export function calculateFromPer100g(per100g, grams) {
  const ratio = Math.max(0, Number(grams) || 0) / 100
  const result = emptyNutrients()
  for (const key of NUTRIENT_KEYS) {
    result[key] = roundNutrient(key, (Number(per100g?.[key]) || 0) * ratio)
  }
  return result
}

/**
 * Dynamically computes total & per-100g nutrition for a recipe built from
 * verified ingredients (either built-in IFCT/USDA ingredients or custom USDA per100g).
 *
 * @param {Array<{ ingredientId?: string, name?: string, grams: number, per100g?: object, source?: string }>} ingredients
 * @param {number} [cookedWeightGrams] Optional cooked yield weight for per-100g normalization
 */
export function calculateRecipeNutrition(ingredients, cookedWeightGrams = null) {
  const rawTotals = emptyNutrients()
  let rawWeightSum = 0
  const sourcesSet = new Set()
  const breakdown = []

  for (const item of ingredients || []) {
    const grams = Math.max(0, Number(item.grams) || 0)
    const ref = item.ingredientId ? INDIAN_INGREDIENTS[item.ingredientId] : null
    const per100g = item.per100g || ref?.per100g

    if (!per100g || grams === 0) continue

    const source = item.source || ref?.source || 'Verified Reference'
    sourcesSet.add(source)
    rawWeightSum += grams

    const itemTotals = calculateFromPer100g(per100g, grams)
    for (const key of NUTRIENT_KEYS) {
      rawTotals[key] += (Number(per100g[key]) || 0) * (grams / 100)
    }

    breakdown.push({
      ingredientId: item.ingredientId || null,
      name: item.name || ref?.name || 'Ingredient',
      grams,
      source,
      nutrients: itemTotals
    })
  }

  const effectiveWeight = cookedWeightGrams && cookedWeightGrams > 0 ? cookedWeightGrams : rawWeightSum
  const per100g = emptyNutrients()
  if (effectiveWeight > 0) {
    const factor = 100 / effectiveWeight
    for (const key of NUTRIENT_KEYS) {
      per100g[key] = roundNutrient(key, rawTotals[key] * factor)
    }
  }

  return {
    totals: roundNutrientMap(rawTotals),
    per100g,
    rawWeightGrams: Math.round(rawWeightSum),
    effectiveWeightGrams: Math.round(effectiveWeight),
    sources: Array.from(sourcesSet),
    breakdown
  }
}

/**
 * Sums nutrition across an array of logged meal entries.
 * @param {Array<{ nutrition: object }>} entries
 */
export function sumMealEntries(entries) {
  const acc = emptyNutrients()
  for (const entry of entries || []) {
    const n = entry?.nutrition || {}
    for (const key of NUTRIENT_KEYS) {
      acc[key] += Number(n[key]) || 0
    }
  }
  return roundNutrientMap(acc)
}

/**
 * Computes consumed vs target progress and remaining amounts.
 */
export function calculateRemaining(targets, consumed) {
  const metrics = ['calories', 'protein', 'carbs', 'fat', 'fibre']
  const summary = {}

  for (const m of metrics) {
    const target = Math.max(1, Number(targets?.[m]) || 0)
    const used = Math.max(0, Number(consumed?.[m]) || 0)
    const remaining = Math.round((target - used) * 10) / 10
    const percent = Math.min(100, Math.round((used / target) * 100))

    summary[m] = {
      target,
      consumed: m === 'calories' ? Math.round(used) : Math.round(used * 10) / 10,
      remaining: m === 'calories' ? Math.round(remaining) : remaining,
      percent,
      isOver: used > target
    }
  }
  return summary
}
