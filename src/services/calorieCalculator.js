export const ACTIVITY_LEVELS = [
  {
    id: 'sedentary',
    label: 'Sedentary',
    description: 'Desk job, little or no structured exercise',
    multiplier: 1.2
  },
  {
    id: 'light',
    label: 'Lightly Active',
    description: 'Light walking or exercise 1–3 days/week',
    multiplier: 1.375
  },
  {
    id: 'moderate',
    label: 'Moderately Active',
    description: 'Moderate workouts or brisk walking 3–5 days/week',
    multiplier: 1.55
  },
  {
    id: 'active',
    label: 'Very Active',
    description: 'Hard exercise or sports 6–7 days/week',
    multiplier: 1.725
  },
  {
    id: 'very_active',
    label: 'Athlete / Physical Job',
    description: 'Intense daily training or physically demanding work',
    multiplier: 1.9
  }
]

export const FITNESS_GOALS = [
  {
    id: 'lose',
    label: 'Fat Loss',
    calorieDelta: -450,
    proteinPerKg: 1.4,
    fatRatio: 0.25,
    description: 'Steady ~450 kcal daily deficit with higher protein retention'
  },
  {
    id: 'maintain',
    label: 'Maintain Weight',
    calorieDelta: 0,
    proteinPerKg: 1.1,
    fatRatio: 0.27,
    description: 'Balanced maintenance calories and Indian macro distribution'
  },
  {
    id: 'gain',
    label: 'Healthy Weight Gain',
    calorieDelta: 300,
    proteinPerKg: 1.3,
    fatRatio: 0.27,
    description: 'Gentle +300 kcal surplus for gradual weight gain'
  },
  {
    id: 'muscle',
    label: 'Lean Muscle Gain',
    calorieDelta: 350,
    proteinPerKg: 1.7,
    fatRatio: 0.25,
    description: 'Moderate surplus paired with higher protein intake'
  }
]

/**
 * Calculates Basal Metabolic Rate using the Mifflin-St Jeor equation.
 * @param {{ age: number, gender: 'male'|'female'|'other', heightCm: number, weightKg: number }} params
 * @returns {number} BMR in kcal/day (rounded)
 */
export function calculateBMR({ age, gender, heightCm, weightKg }) {
  const safeAge = Math.max(10, Number(age) || 28)
  const safeHeight = Math.max(100, Number(heightCm) || 168)
  const safeWeight = Math.max(25, Number(weightKg) || 65)

  const base = 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge
  if (gender === 'male') return Math.round(base + 5)
  if (gender === 'female') return Math.round(base - 161)
  return Math.round(base - 78)
}

/**
 * Calculates TDEE and recommended daily calorie & macro targets.
 * @param {object} profile
 * @returns {{ bmr: number, tdee: number, calories: number, protein: number, carbs: number, fat: number, fibre: number }}
 */
export function calculateRecommendedTargets(profile) {
  const bmr = calculateBMR(profile)
  const activity = ACTIVITY_LEVELS.find((a) => a.id === profile.activityLevel) || ACTIVITY_LEVELS[1]
  const goal = FITNESS_GOALS.find((g) => g.id === profile.goal) || FITNESS_GOALS[1]

  const tdee = Math.round(bmr * activity.multiplier)
  const minFloor = profile.gender === 'male' ? 1400 : 1200
  const calories = Math.max(minFloor, Math.round(tdee + goal.calorieDelta))

  const weightKg = Math.max(25, Number(profile.weightKg) || 65)
  const protein = Math.round(weightKg * goal.proteinPerKg)
  const fat = Math.round((calories * goal.fatRatio) / 9)

  const usedCalories = protein * 4 + fat * 9
  const remainingCarbCalories = Math.max(calories * 0.25, calories - usedCalories)
  const carbs = Math.round(remainingCarbCalories / 4)

  // ICMR/WHO guideline: ~14g dietary fibre per 1000 kcal
  const fibre = Math.max(20, Math.round((calories / 1000) * 14))

  return {
    bmr,
    tdee,
    calories,
    protein,
    carbs,
    fat,
    fibre
  }
}

/**
 * Computes BMI and category label.
 */
export function calculateBMI(weightKg, heightCm) {
  const hMeters = (Number(heightCm) || 168) / 100
  const bmi = (Number(weightKg) || 65) / (hMeters * hMeters)
  const rounded = Math.round(bmi * 10) / 10

  // Includes Asian-Indian BMI cutoffs note-friendly classification
  let category = 'Normal'
  if (rounded < 18.5) category = 'Underweight'
  else if (rounded < 23) category = 'Normal (Asian Cutoff)'
  else if (rounded < 25) category = 'Overweight Risk (Asian Cutoff)'
  else if (rounded < 30) category = 'Overweight'
  else category = 'Obese'

  return { bmi: rounded, category }
}
