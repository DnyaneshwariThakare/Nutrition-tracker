/**
 * Pure MET-based Calorie Burn Calculation & Validation Utility.
 *
 * Formula:
 *   Calories Burned = MET * 3.5 * Weight(kg) / 200 * Duration(minutes)
 *
 * Note: This provides an estimate based on Adult Compendium MET values,
 * not a clinical measurement of an individual's energy expenditure.
 */

export const MIN_WEIGHT_KG = 20
export const MAX_WEIGHT_KG = 300
export const MIN_DURATION_MINUTES = 1
export const MAX_DURATION_MINUTES = 1440
export const MIN_MET_VALUE = 0.8
export const MAX_MET_VALUE = 25

/**
 * Resolves the MET value for a predefined or custom activity at a given intensity.
 * @param {object} activity
 * @param {'light'|'moderate'|'vigorous'} [intensity]
 * @returns {number}
 */
export function resolveActivityMet(activity, intensity = 'moderate') {
  if (!activity) return 0
  if (activity.isCustom && Number.isFinite(Number(activity.metValue))) {
    return Number(activity.metValue)
  }
  const map = activity.metByIntensity || {}
  if (Number.isFinite(Number(map[intensity]))) {
    return Number(map[intensity])
  }
  return Number(map.moderate ?? map.light ?? map.vigorous ?? activity.metValue ?? 0)
}

/**
 * Validates core exercise calculation inputs.
 * @param {{ bodyWeightKg: any, durationMinutes: any, metValue: any }} params
 * @returns {{ valid: boolean, errors: string[], bodyWeightKg: number, durationMinutes: number, metValue: number }}
 */
export function validateExerciseInputs({ bodyWeightKg, durationMinutes, metValue }) {
  const errors = []

  const weight = Number(bodyWeightKg)
  const duration = Number(durationMinutes)
  const met = Number(metValue)

  if (bodyWeightKg === null || bodyWeightKg === undefined || bodyWeightKg === '' || !Number.isFinite(weight)) {
    errors.push('Body weight (kg) is required.')
  } else if (weight < MIN_WEIGHT_KG || weight > MAX_WEIGHT_KG) {
    errors.push(`Body weight must be between ${MIN_WEIGHT_KG} and ${MAX_WEIGHT_KG} kg.`)
  }

  if (
    durationMinutes === null ||
    durationMinutes === undefined ||
    durationMinutes === '' ||
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    errors.push('Duration must be greater than 0 minutes.')
  } else if (duration < MIN_DURATION_MINUTES || duration > MAX_DURATION_MINUTES) {
    errors.push(`Duration must be between ${MIN_DURATION_MINUTES} and ${MAX_DURATION_MINUTES} minutes.`)
  }

  if (!Number.isFinite(met) || met < MIN_MET_VALUE || met > MAX_MET_VALUE) {
    errors.push(`MET value must be between ${MIN_MET_VALUE} and ${MAX_MET_VALUE}.`)
  }

  return {
    valid: errors.length === 0,
    errors,
    bodyWeightKg: weight,
    durationMinutes: duration,
    metValue: met
  }
}

/**
 * Calculates estimated calories burned using the MET equation.
 * @param {{ metValue: number, bodyWeightKg: number, durationMinutes: number }} params
 */
export function calculateCaloriesBurned({ metValue, bodyWeightKg, durationMinutes }) {
  const validation = validateExerciseInputs({ metValue, bodyWeightKg, durationMinutes })
  if (!validation.valid) {
    return {
      valid: false,
      rawCalories: 0,
      caloriesBurned: 0,
      errors: validation.errors
    }
  }

  const rawCalories =
    ((validation.metValue * 3.5 * validation.bodyWeightKg) / 200) * validation.durationMinutes
  return {
    valid: true,
    rawCalories: Math.round(rawCalories * 100) / 100,
    caloriesBurned: Math.round(rawCalories),
    errors: []
  }
}

/**
 * Computes net calories after subtracting estimated exercise calories burned.
 * Does not modify TDEE or target calories.
 */
export function calculateNetCalories(caloriesConsumed, caloriesBurned) {
  const consumed = Math.max(0, Math.round(Number(caloriesConsumed) || 0))
  const burned = Math.max(0, Math.round(Number(caloriesBurned) || 0))
  return {
    consumed,
    burned,
    netCalories: consumed - burned
  }
}

/**
 * Aggregates totals across an array of exercise sessions.
 */
export function summarizeExerciseSessions(sessions = []) {
  let totalCalories = 0
  let totalDurationMinutes = 0
  let totalDistanceKm = 0
  let totalSteps = 0

  for (const s of sessions || []) {
    if (!s || typeof s !== 'object') continue
    totalCalories += Math.max(0, Math.round(Number(s.caloriesBurned) || 0))
    totalDurationMinutes += Math.max(0, Math.round(Number(s.durationMinutes) || 0))
    totalDistanceKm += Math.max(0, Number(s.distanceKm) || 0)
    totalSteps += Math.max(0, Math.round(Number(s.steps) || 0))
  }

  return {
    totalCalories,
    totalDurationMinutes,
    sessionCount: Array.isArray(sessions) ? sessions.length : 0,
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    totalSteps
  }
}
