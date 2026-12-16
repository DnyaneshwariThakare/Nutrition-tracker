<script setup>
import { computed, ref, watch } from 'vue'
import { ACTIVITY_LEVELS, FITNESS_GOALS } from '@/services/calorieCalculator'
import { useProfileStore } from '@/stores/profileStore'

const profileStore = useProfileStore()

const form = ref({
  ...profileStore.profile,
  customTargets: { ...profileStore.profile.customTargets }
})

const savedNotice = ref(false)

watch(
  form,
  (val) => {
    profileStore.updateProfile(val)
  },
  { deep: true }
)

const recommended = computed(() => profileStore.recommended)
const bmiInfo = computed(() => profileStore.bmiInfo)

function saveAndNotify() {
  profileStore.updateProfile(form.value)
  savedNotice.value = true
  setTimeout(() => {
    savedNotice.value = false
  }, 3000)
}

function fillCustomFromRecommended() {
  profileStore.applyRecommendedToCustom()
  form.value.customTargets = { ...profileStore.profile.customTargets }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">User Profile &amp; Targets</h1>
        <p class="page-subtitle">
          Personalize BMR, TDEE, and daily calorie &amp; macronutrient targets.
        </p>
      </div>
    </div>

    <div v-if="savedNotice" class="alert alert-success mb-4">
      Profile &amp; daily nutrition targets updated.
    </div>

    <div class="grid-2">
      <!-- Personal Details Form -->
      <form class="card grid" @submit.prevent="saveAndNotify">
        <h3 style="font-size: 17px">Body Metrics &amp; Lifestyle</h3>

        <div class="form-group">
          <label class="form-label">Name</label>
          <input v-model="form.name" type="text" class="form-input" placeholder="Your name" />
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Age (years)</label>
            <input v-model.number="form.age" type="number" min="12" max="100" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Gender</label>
            <select v-model="form.gender" class="form-select">
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Height (cm)</label>
            <input v-model.number="form.heightCm" type="number" min="100" max="240" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Weight (kg)</label>
            <input v-model.number="form.weightKg" type="number" min="25" max="250" step="0.5" class="form-input" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Activity Level</label>
          <select v-model="form.activityLevel" class="form-select">
            <option v-for="level in ACTIVITY_LEVELS" :key="level.id" :value="level.id">
              {{ level.label }} — {{ level.description }} (×{{ level.multiplier }})
            </option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Fitness Goal</label>
          <select v-model="form.goal" class="form-select">
            <option v-for="g in FITNESS_GOALS" :key="g.id" :value="g.id">
              {{ g.label }} — {{ g.description }}
            </option>
          </select>
        </div>

        <div style="display: flex; justify-content: flex-end">
          <button type="submit" class="btn btn-primary">Save Profile</button>
        </div>
      </form>

      <!-- BMR / TDEE & Custom Targets -->
      <div class="grid" style="align-content: start">
        <div class="card">
          <h3 style="font-size: 17px">Calculated Energy Requirements</h3>
          <p class="text-xs text-muted mt-1">
            Calculated live using the Mifflin-St Jeor BMR equation &amp; activity multiplier.
          </p>

          <div class="grid-3 mt-3">
            <div class="card-soft">
              <div class="text-xs text-muted">BMR</div>
              <strong style="font-size: 18px">{{ recommended.bmr }} kcal</strong>
            </div>
            <div class="card-soft">
              <div class="text-xs text-muted">Maintenance (TDEE)</div>
              <strong style="font-size: 18px">{{ recommended.tdee }} kcal</strong>
            </div>
            <div class="card-soft">
              <div class="text-xs text-muted">BMI</div>
              <strong style="font-size: 18px">{{ bmiInfo.bmi }}</strong>
              <div class="text-xs text-secondary">{{ bmiInfo.category }}</div>
            </div>
          </div>

          <div class="card-soft mt-3">
            <div class="text-xs text-muted">Recommended Daily Targets</div>
            <div class="mt-1" style="font-weight: 700; color: var(--green-700)">
              {{ recommended.calories }} kcal • P {{ recommended.protein }}g •
              C {{ recommended.carbs }}g • F {{ recommended.fat }}g • Fibre {{ recommended.fibre }}g
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex-between flex-wrap mb-3">
            <div>
              <h3 style="font-size: 17px">Custom Daily Targets</h3>
              <p class="text-xs text-muted mt-1">
                Override calculated targets if advised by a dietitian or coach.
              </p>
            </div>
            <label class="flex-row text-sm" style="cursor: pointer">
              <input v-model="form.useCustomTargets" type="checkbox" />
              <span>Enable Custom</span>
            </label>
          </div>

          <div class="grid-2" style="gap: 10px">
            <div class="form-group">
              <label class="form-label">Daily Calories (kcal)</label>
              <input
                v-model.number="form.customTargets.calories"
                type="number"
                min="800"
                class="form-input"
                :disabled="!form.useCustomTargets"
              />
            </div>
            <div class="form-group">
              <label class="form-label">Protein (g)</label>
              <input
                v-model.number="form.customTargets.protein"
                type="number"
                min="20"
                class="form-input"
                :disabled="!form.useCustomTargets"
              />
            </div>
            <div class="form-group">
              <label class="form-label">Carbs (g)</label>
              <input
                v-model.number="form.customTargets.carbs"
                type="number"
                min="30"
                class="form-input"
                :disabled="!form.useCustomTargets"
              />
            </div>
            <div class="form-group">
              <label class="form-label">Fats (g)</label>
              <input
                v-model.number="form.customTargets.fat"
                type="number"
                min="15"
                class="form-input"
                :disabled="!form.useCustomTargets"
              />
            </div>
            <div class="form-group">
              <label class="form-label">Dietary Fibre (g)</label>
              <input
                v-model.number="form.customTargets.fibre"
                type="number"
                min="10"
                class="form-input"
                :disabled="!form.useCustomTargets"
              />
            </div>
          </div>

          <div class="mt-3">
            <button type="button" class="btn btn-secondary btn-sm" @click="fillCustomFromRecommended">
              Copy Recommended Values
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
