import { INDIAN_DISHES } from '../data/indianDishes.js'

/**
 * Resizes and compresses a user-selected image File to a base64 JPEG/WebP payload
 * suitable for fast AI vision analysis via the Cloudflare Worker.
 * @param {File} file
 * @param {{ maxDimension?: number, quality?: number }} [options]
 * @returns {Promise<{ base64: string, mimeType: string, previewUrl: string }>}
 */
export async function prepareFoodImage(file, options = {}) {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPEG, PNG, or WebP).')
  }

  const maxDimension = options.maxDimension || 1024
  const quality = options.quality || 0.82

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read the selected image file.'))
    reader.readAsDataURL(file)
  })

  const img = await new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Selected file could not be decoded as an image.'))
    image.src = dataUrl
  })

  let { width, height } = img
  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height)
    width = Math.round(width * ratio)
    height = Math.round(height * ratio)
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, width, height)

  const outputMime = 'image/jpeg'
  const compressedDataUrl = canvas.toDataURL(outputMime, quality)
  const base64 = compressedDataUrl.split(',')[1]

  return {
    base64,
    mimeType: outputMime,
    previewUrl: compressedDataUrl
  }
}

/**
 * Matches an AI-identified food name against verified Indian dish recipes.
 * @param {string} foodName
 * @param {Array} [customRecipes]
 */
export function matchIndianDishRecipe(foodName, customRecipes = []) {
  const normalized = String(foodName || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (!normalized) return null

  const allDishes = [...(customRecipes || []), ...INDIAN_DISHES]

  // Exact or alias match first
  for (const dish of allDishes) {
    const dishNameNorm = dish.name.toLowerCase()
    if (dishNameNorm === normalized || normalized.includes(dishNameNorm)) {
      return dish
    }
    for (const alias of dish.aliases || []) {
      const aliasNorm = alias.toLowerCase()
      if (normalized === aliasNorm || normalized.includes(aliasNorm)) {
        return dish
      }
    }
  }

  // Word overlap fallback
  const tokens = normalized.split(' ').filter((t) => t.length > 2)
  let bestDish = null
  let bestScore = 0
  for (const dish of allDishes) {
    const haystack = [dish.name, ...(dish.aliases || [])].join(' ').toLowerCase()
    let score = 0
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += 1
    }
    if (score > bestScore) {
      bestScore = score
      bestDish = dish
    }
  }

  return bestScore > 0 ? bestDish : null
}

/**
 * Sends the compressed food image to the configured Cloudflare Worker proxy.
 * The Gemini API key NEVER lives in the browser; it stays exclusively in the Worker secret.
 *
 * @param {{ imageBase64: string, mimeType: string, hintText?: string, workerUrl: string }} params
 */
export async function analyzeFoodPhoto({ imageBase64, mimeType, hintText = '', workerUrl }) {
  const cleanWorkerUrl = String(workerUrl || '').trim().replace(/\/+$/, '')
  if (!cleanWorkerUrl) {
    throw new Error(
      'AI Worker endpoint is not configured. Configure your Cloudflare Worker URL in Settings or .env to use Gemini photo recognition.'
    )
  }

  const response = await fetch(`${cleanWorkerUrl}/api/analyze-food`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      imageBase64,
      mimeType,
      hintText: String(hintText || '').slice(0, 300)
    })
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(payload.error || `AI recognition request failed (${response.status}).`)
  }

  const items = Array.isArray(payload.items) ? payload.items : []
  return {
    mealSummary: payload.mealSummary || '',
    items: items.map((item, idx) => ({
      tempId: `ai_${Date.now()}_${idx}`,
      name: String(item.name || 'Unidentified Food').trim(),
      category: String(item.category || 'Homemade Meal').trim(),
      quantity: Math.max(0.25, Number(item.quantity) || 1),
      unit: String(item.unit || 'serving').trim(),
      estimatedGrams: Math.max(5, Math.round(Number(item.estimatedGrams) || 100)),
      possibleIngredients: Array.isArray(item.possibleIngredients)
        ? item.possibleIngredients.map(String)
        : [],
      confidence: ['high', 'medium', 'low'].includes(String(item.confidence).toLowerCase())
        ? String(item.confidence).toLowerCase()
        : 'medium',
      notes: String(item.notes || '').trim(),
      portionEstimated: true
    }))
  }
}
