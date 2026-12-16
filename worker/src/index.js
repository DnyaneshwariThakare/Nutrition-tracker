const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_BASE64_BYTES = 5 * 1024 * 1024 // ~5 MB base64 cap
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX_AI_REQUESTS = 12
const RATE_LIMIT_MAX_USDA_REQUESTS = 40

// Per-isolate sliding-window rate limiter keyed by client IP + bucket
const rateBuckets = new Map()

function checkRateLimit(ip, bucket, maxRequests) {
  const now = Date.now()
  const key = `${bucket}:${ip}`
  const entries = (rateBuckets.get(key) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS)

  if (entries.length >= maxRequests) {
    const oldest = entries[0]
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000))
    return { allowed: false, retryAfterSec }
  }

  entries.push(now)
  rateBuckets.set(key, entries)
  return { allowed: true, retryAfterSec: 0 }
}

function getCorsHeaders(request, env) {
  const origin = request.headers.get('Origin') || ''
  const configured = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  let allowOrigin = '*'
  if (configured.length > 0) {
    const isLocal = origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')
    allowOrigin = configured.includes(origin) || isLocal ? origin : configured[0]
  } else if (origin) {
    allowOrigin = origin
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  }
}

function jsonResponse(data, status, corsHeaders, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
      ...extraHeaders
    }
  })
}

async function handleAnalyzeFood(request, env, corsHeaders, clientIp) {
  const limit = checkRateLimit(clientIp, 'ai', RATE_LIMIT_MAX_AI_REQUESTS)
  if (!limit.allowed) {
    return jsonResponse(
      { error: `Rate limit exceeded. Please retry in ${limit.retryAfterSec}s.` },
      429,
      corsHeaders,
      { 'Retry-After': String(limit.retryAfterSec) }
    )
  }

  if (!env.GEMINI_API_KEY) {
    return jsonResponse(
      { error: 'GEMINI_API_KEY secret is not configured on the Cloudflare Worker.' },
      503,
      corsHeaders
    )
  }

  let body
  try {
    body = await request.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders)
  }

  const { imageBase64, mimeType, hintText = '' } = body || {}

  if (!imageBase64 || typeof imageBase64 !== 'string') {
    return jsonResponse({ error: 'imageBase64 is required.' }, 400, corsHeaders)
  }
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return jsonResponse(
      { error: 'Unsupported mimeType. Allowed: image/jpeg, image/png, image/webp.' },
      400,
      corsHeaders
    )
  }
  if (imageBase64.length > MAX_IMAGE_BASE64_BYTES) {
    return jsonResponse({ error: 'Image payload exceeds 5 MB limit.' }, 413, corsHeaders)
  }

  const cleanHint = String(hintText || '').slice(0, 300).trim()
  const model = env.GEMINI_MODEL || 'gemini-2.5-flash'
  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`

  const prompt = [
    'You are an expert Indian and global culinary food recognition assistant.',
    'Analyze the uploaded food photograph and identify every distinct food item visible on the plate or table.',
    'For Indian thalis or homemade meals, recognize items like chapati/roti, dal, sabji (e.g., sponge gourd/turai, lauki, bhindi), rice, curd/dahi, poha, idli, paneer, etc.',
    'Estimate serving count, serving unit (e.g. piece, bowl, katori, plate, cup), approximate edible weight in grams, likely ingredients, and confidence (high, medium, low).',
    'IMPORTANT: Do NOT estimate or output calories, protein, carbs, fats, or any nutrition numbers. Only identify food items and portion sizes.',
    cleanHint ? `User meal context hint: "${cleanHint}"` : ''
  ]
    .filter(Boolean)
    .join('\n')

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inline_data: {
              mime_type: mimeType,
              data: imageBase64
            }
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          mealSummary: { type: 'STRING' },
          items: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                name: { type: 'STRING' },
                category: { type: 'STRING' },
                quantity: { type: 'NUMBER' },
                unit: { type: 'STRING' },
                estimatedGrams: { type: 'NUMBER' },
                possibleIngredients: {
                  type: 'ARRAY',
                  items: { type: 'STRING' }
                },
                confidence: {
                  type: 'STRING',
                  enum: ['high', 'medium', 'low']
                },
                notes: { type: 'STRING' }
              },
              required: ['name', 'category', 'quantity', 'unit', 'estimatedGrams', 'confidence']
            }
          }
        },
        required: ['mealSummary', 'items']
      }
    }
  }

  const geminiRes = await fetch(geminiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })

  if (!geminiRes.ok) {
    const errText = await geminiRes.text().catch(() => '')
    return jsonResponse(
      { error: `Gemini API returned ${geminiRes.status}: ${errText.slice(0, 200)}` },
      502,
      corsHeaders
    )
  }

  const geminiJson = await geminiRes.json()
  const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!rawText) {
    return jsonResponse({ error: 'Gemini returned an empty recognition response.' }, 502, corsHeaders)
  }

  try {
    const parsed = JSON.parse(rawText)
    return jsonResponse(parsed, 200, corsHeaders)
  } catch {
    return jsonResponse({ error: 'Failed to parse Gemini JSON output.' }, 502, corsHeaders)
  }
}

async function handleUsdaProxy(url, env, corsHeaders, clientIp) {
  const limit = checkRateLimit(clientIp, 'usda', RATE_LIMIT_MAX_USDA_REQUESTS)
  if (!limit.allowed) {
    return jsonResponse(
      { error: `USDA proxy rate limit exceeded. Retry in ${limit.retryAfterSec}s.` },
      429,
      corsHeaders,
      { 'Retry-After': String(limit.retryAfterSec) }
    )
  }

  const usdaKey = env.USDA_API_KEY || 'DEMO_KEY'

  if (url.pathname === '/api/usda/search') {
    const query = (url.searchParams.get('query') || '').trim()
    if (!query) {
      return jsonResponse({ error: 'Query parameter is required.' }, 400, corsHeaders)
    }
    const pageSize = Math.min(25, Math.max(1, Number(url.searchParams.get('pageSize')) || 12))
    const upstream = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(
      usdaKey
    )}&query=${encodeURIComponent(query)}&pageSize=${pageSize}&dataType=Foundation,SR%20Legacy,Survey%20(FNDDS),Branded`

    const res = await fetch(upstream)
    const body = await res.text()
    return new Response(body, {
      status: res.status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    })
  }

  if (url.pathname.startsWith('/api/usda/food/')) {
    const fdcId = url.pathname.replace('/api/usda/food/', '').trim()
    if (!/^\d+$/.test(fdcId)) {
      return jsonResponse({ error: 'Invalid fdcId.' }, 400, corsHeaders)
    }
    const upstream = `https://api.nal.usda.gov/fdc/v1/food/${fdcId}?api_key=${encodeURIComponent(usdaKey)}`
    const res = await fetch(upstream)
    const body = await res.text()
    return new Response(body, {
      status: res.status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    })
  }

  return jsonResponse({ error: 'Not found' }, 404, corsHeaders)
}

export default {
  async fetch(request, env) {
    const corsHeaders = getCorsHeaders(request, env)

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders })
    }

    const url = new URL(request.url)
    const clientIp = request.headers.get('CF-Connecting-IP') || '127.0.0.1'

    if (request.method === 'GET' && url.pathname === '/api/health') {
      return jsonResponse(
        {
          ok: true,
          service: 'nutrisattva-worker',
          geminiConfigured: Boolean(env.GEMINI_API_KEY),
          usdaConfigured: Boolean(env.USDA_API_KEY)
        },
        200,
        corsHeaders
      )
    }

    if (request.method === 'POST' && url.pathname === '/api/analyze-food') {
      return handleAnalyzeFood(request, env, corsHeaders, clientIp)
    }

    if (request.method === 'GET' && url.pathname.startsWith('/api/usda/')) {
      return handleUsdaProxy(url, env, corsHeaders, clientIp)
    }

    return jsonResponse({ error: 'Route not found' }, 404, corsHeaders)
  }
}
