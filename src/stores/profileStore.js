import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { storageService } from '@/services/storageService'
import {
  ACTIVITY_LEVELS,
  FITNESS_GOALS,
  calculateBMI,
  calculateRecommendedTargets
} from '@/services/calorieCalculator'

const PROFILE_STORAGE_KEY = 'user_profile'

const DEFAULT_PROFILE = {
  name: 'Guest',
  age: 28,
  gender: 'female',
  heightCm: 162,
  weightKg: 60,
  activityLevel: 'light',
  goal: 'maintain',
  useCustomTargets: false,
  customTargets: {
    calories: 1800,
    protein: 75,
    carbs: 220,
    fat: 55,
    fibre: 28
  }
}

export const useProfileStore = defineStore('profile', () => {
  const saved = storageService.get(PROFILE_STORAGE_KEY, null)
  const profile = ref({
    ...DEFAULT_PROFILE,
    ...(saved || {}),
    customTargets: {
      ...DEFAULT_PROFILE.customTargets,
      ...(saved?.customTargets || {})
    }
  })

  const recommended = computed(() => calculateRecommendedTargets(profile.value))

  const dailyTargets = computed(() => {
    if (profile.value.useCustomTargets) {
      return {
        bmr: recommended.value.bmr,
        tdee: recommended.value.tdee,
        calories: Math.max(800, Number(profile.value.customTargets.calories) || 1500),
        protein: Math.max(20, Number(profile.value.customTargets.protein) || 60),
        carbs: Math.max(30, Number(profile.value.customTargets.carbs) || 180),
        fat: Math.max(15, Number(profile.value.customTargets.fat) || 50),
        fibre: Math.max(10, Number(profile.value.customTargets.fibre) || 25)
      }
    }
    return recommended.value
  })

  const bmiInfo = computed(() => calculateBMI(profile.value.weightKg, profile.value.heightCm))

  const goalLabel = computed(() => {
    const found = FITNESS_GOALS.find((g) => g.id === profile.value.goal)
    return found ? found.label : 'Maintain Weight'
  })

  const activityLabel = computed(() => {
    const found = ACTIVITY_LEVELS.find((a) => a.id === profile.value.activityLevel)
    return found ? found.label : 'Lightly Active'
  })

  function updateProfile(patch) {
    profile.value = {
      ...profile.value,
      ...patch,
      customTargets: {
        ...profile.value.customTargets,
        ...(patch.customTargets || {})
      }
    }
    storageService.set(PROFILE_STORAGE_KEY, profile.value)
  }

  function applyRecommendedToCustom() {
    const rec = recommended.value
    updateProfile({
      customTargets: {
        calories: rec.calories,
        protein: rec.protein,
        carbs: rec.carbs,
        fat: rec.fat,
        fibre: rec.fibre
      }
    })
  }

  function resetProfile() {
    profile.value = {
      ...DEFAULT_PROFILE,
      customTargets: { ...DEFAULT_PROFILE.customTargets }
    }
    storageService.set(PROFILE_STORAGE_KEY, profile.value)
  }

  function reloadFromStorage() {
    const fresh = storageService.get(PROFILE_STORAGE_KEY, null)
    profile.value = {
      ...DEFAULT_PROFILE,
      ...(fresh || {}),
      customTargets: {
        ...DEFAULT_PROFILE.customTargets,
        ...(fresh?.customTargets || {})
      }
    }
  }

  return {
    profile,
    recommended,
    dailyTargets,
    bmiInfo,
    goalLabel,
    activityLabel,
    updateProfile,
    applyRecommendedToCustom,
    resetProfile,
    reloadFromStorage
  }
})
