<script setup>
import { computed, ref, watch } from 'vue'
import ExerciseIcon from './ExerciseIcon.vue'
import ExerciseSessionCard from './ExerciseSessionCard.vue'
import { useToast } from '@/composables/useToast'
import { EXERCISE_CATEGORIES, INTENSITY_LEVELS } from '@/data/exerciseActivities'
import {
  calculateCaloriesBurned,
  resolveActivityMet,
  summarizeExerciseSessions
} from '@/services/exerciseCalculator'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useProfileStore } from '@/stores/profileStore'

const emit = defineEmits(['logged', 'openCustom'])

const exerciseStore = useExerciseStore()
const profileStore = useProfileStore()
const { showToast: pushGlobalToast } = useToast()

const searchQuery = ref('')
const selectedCategory = ref('all')
const selectedActivityId = ref('walking')

const profileWeightAvailable = computed(() => {
  const w = Number(profileStore.profile?.weightKg)
  return Number.isFinite(w) && w >= 20 && w <= 300
})

const sessionDate = ref(exerciseStore.selectedDate)
const durationMinutes = ref(30)
const intensity = ref('moderate')
const bodyWeightKg = ref(profileWeightAvailable.value ? Number(profileStore.profile.weightKg) : '')
const distanceKm = ref('')
const steps = ref('')
const notes = ref('')

const saveError = ref('')
const saveSuccess = ref('')

watch(
  () => exerciseStore.selectedDate,
  (val) => {
    sessionDate.value = val
  }
)

watch(
  () => profileStore.profile?.weightKg,
  (newWeight) => {
    const w = Number(newWeight)
    if (bodyWeightKg.value === '' && Number.isFinite(w) && w >= 20) {
      bodyWeightKg.value = w
    }
  }
)

const filteredActivities = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return exerciseStore.allActivities.filter((act) => {
    if (selectedCategory.value !== 'all' && act.category !== selectedCategory.value) {
      return false
    }
    if (!q) return true
    const hay = [act.name, act.description || '', ...(act.aliases || [])].join(' ').toLowerCase()
    return hay.includes(q)
  })
})

const selectedActivity = computed(() => {
  return (
    exerciseStore.allActivities.find((a) => a.id === selectedActivityId.value) ||
    filteredActivities.value[0] ||
    exerciseStore.allActivities[0]
  )
})

function selectActivity(act) {
  selectedActivityId.value = act.id
  intensity.value = act.defaultIntensity || 'moderate'
  if (!act.supportsDistance) distanceKm.value = ''
  if (!act.supportsSteps) steps.value = ''
  saveError.value = ''
}

const activeMet = computed(() => resolveActivityMet(selectedActivity.value, intensity.value))

const sessionsForFormDate = computed(() => {
  return Array.isArray(exerciseStore.logsByDate[sessionDate.value])
    ? exerciseStore.logsByDate[sessionDate.value]
    : []
})

const summaryForFormDate = computed(() => summarizeExerciseSessions(sessionsForFormDate.value))

const loggedActivityMinutesMap = computed(() => {
  const map = new Map()
  for (const s of sessionsForFormDate.value) {
    map.set(s.activityId, (map.get(s.activityId) || 0) + (Number(s.durationMinutes) || 0))
  }
  return map
})

const calorieEstimate = computed(() =>
  calculateCaloriesBurned({
    metValue: activeMet.value,
    bodyWeightKg: bodyWeightKg.value,
    durationMinutes: durationMinutes.value
  })
)

function categoryLabel(catId) {
  return EXERCISE_CATEGORIES.find((c) => c.id === catId)?.label || 'Custom'
}

function submitActivity() {
  saveError.value = ''
  saveSuccess.value = ''

  if (!selectedActivity.value) {
    saveError.value = 'Please select an activity.'
    return
  }

  if (!calorieEstimate.value.valid) {
    saveError.value = calorieEstimate.value.errors.join(' ')
    return
  }

  try {
    const saved = exerciseStore.addSession({
      activityId: selectedActivity.value.id,
      activityName: selectedActivity.value.name,
      category: selectedActivity.value.category,
      date: sessionDate.value,
      durationMinutes: Number(durationMinutes.value),
      intensity: intensity.value,
      bodyWeightKg: Number(bodyWeightKg.value),
      metValue: activeMet.value,
      distanceKm:
        selectedActivity.value.supportsDistance && distanceKm.value !== ''
          ? Number(distanceKm.value)
          : null,
      steps:
        selectedActivity.value.supportsSteps && steps.value !== '' ? Number(steps.value) : null,
      notes: notes.value,
      isCustomActivity: Boolean(selectedActivity.value.isCustom)
    })

    saveSuccess.value = `Logged ${saved.activityName} (${saved.durationMinutes} min, ~${saved.caloriesBurned} kcal burned).`
    exerciseStore.setSelectedDate(saved.date)
    pushGlobalToast({
      title: `Added ${saved.activityName}`,
      subtitle: `${saved.durationMinutes} min • ${saved.caloriesBurned} kcal burned on ${saved.date}`,
      actionLabel: 'Nutrition Home',
      actionTo: '/'
    })
    distanceKm.value = ''
    steps.value = ''
    notes.value = ''
    emit('logged', saved)
  } catch (err) {
    saveError.value = err.message || 'Could not save activity.'
  }
}
</script>

<template>
  <div class="grid">
    <!-- Activity Search & Picker -->
    <div class="card">
      <div class="flex-between flex-wrap mb-3">
        <div>
          <h3 style="font-size: 17px">1. Choose Physical Activity</h3>
          <p class="text-xs text-muted mt-1">
            Search across 50+ activities or create your own custom MET activity.
          </p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" @click="emit('openCustom')">
          + Create Custom Activity
        </button>
      </div>

      <div class="form-group mb-3">
        <input
          v-model="searchQuery"
          type="search"
          class="form-input"
          placeholder="Search walking, surya namaskar, cricket, cycling, sweeping..."
          aria-label="Search activities"
        />
      </div>

      <div class="tab-bar mb-3">
        <button
          type="button"
          class="tab-btn"
          :class="{ active: selectedCategory === 'all' }"
          @click="selectedCategory = 'all'"
        >
          All Categories
        </button>
        <button
          v-for="cat in EXERCISE_CATEGORIES"
          :key="cat.id"
          type="button"
          class="tab-btn"
          :class="{ active: selectedCategory === cat.id }"
          @click="selectedCategory = cat.id"
        >
          {{ cat.label }}
        </button>
      </div>

      <div v-if="filteredActivities.length === 0" class="card-soft text-sm text-muted">
        No matching activities found. Try a different search or click <strong>+ Create Custom Activity</strong>.
      </div>

      <div v-else class="activity-grid">
        <button
          v-for="act in filteredActivities"
          :key="act.id"
          type="button"
          class="activity-chip"
          :class="{ active: selectedActivity?.id === act.id }"
          @click="selectActivity(act)"
        >
          <span class="chip-icon">
            <ExerciseIcon :category="act.category" :size="18" />
          </span>
          <span style="text-align: left; min-width: 0; flex: 1">
            <span style="display: block; font-weight: 600; font-size: 13.5px">{{ act.name }}</span>
            <span class="text-xs text-muted">
              {{ act.isCustom ? `Custom • MET ${act.metValue}` : categoryLabel(act.category) }}
            </span>
          </span>
          <span
            v-if="loggedActivityMinutesMap.get(act.id)"
            class="badge badge-verified"
            style="flex-shrink: 0"
          >
            ✓ {{ loggedActivityMinutesMap.get(act.id) }}m
          </span>
        </button>
      </div>
    </div>

    <!-- Session Details & Live Calorie Preview -->
    <form v-if="selectedActivity" class="card grid" @submit.prevent="submitActivity">
      <div class="flex-between flex-wrap">
        <div class="flex-row">
          <span class="chip-icon" style="width: 40px; height: 40px">
            <ExerciseIcon :category="selectedActivity.category" :size="20" />
          </span>
          <div>
            <h3 style="font-size: 18px">2. Session Details — {{ selectedActivity.name }}</h3>
            <p class="text-xs text-muted">{{ selectedActivity.description }}</p>
          </div>
        </div>
        <span class="badge" :class="selectedActivity.isCustom ? 'badge-manual' : 'badge-recipe'">
          {{ selectedActivity.isCustom ? 'User-Defined MET' : 'Compendium MET' }}: {{ activeMet }}
        </span>
      </div>

      <div v-if="!profileWeightAvailable" class="alert alert-warning">
        <strong>Body Weight Required</strong>
        <span>
          Your NutriSattva profile weight is missing or invalid. Enter your session weight below or
          update it in <router-link to="/profile" style="text-decoration: underline; font-weight: 600">User Profile</router-link>.
        </span>
      </div>

      <div v-if="saveError" class="alert alert-danger">{{ saveError }}</div>
      <div v-if="saveSuccess" class="alert alert-success">{{ saveSuccess }}</div>

      <div class="grid-4">
        <div class="form-group">
          <label class="form-label">Activity Date *</label>
          <input v-model="sessionDate" type="date" class="form-input" required />
        </div>

        <div class="form-group">
          <label class="form-label">Duration (minutes) *</label>
          <input
            v-model.number="durationMinutes"
            type="number"
            min="1"
            max="1440"
            class="form-input"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Intensity *</label>
          <select v-model="intensity" class="form-select" :disabled="Boolean(selectedActivity.isCustom)">
            <option v-for="lvl in INTENSITY_LEVELS" :key="lvl.id" :value="lvl.id">
              {{ lvl.label }} (MET {{ resolveActivityMet(selectedActivity, lvl.id) }})
            </option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Body Weight (kg) *</label>
          <input
            v-model="bodyWeightKg"
            type="number"
            min="20"
            max="300"
            step="0.5"
            class="form-input"
            placeholder="Enter weight in kg"
            required
          />
          <span class="form-help">Saved per session (won't change past logs if profile changes)</span>
        </div>
      </div>

      <div class="grid-3">
        <div v-if="selectedActivity.supportsDistance" class="form-group">
          <label class="form-label">Distance (km) — Optional</label>
          <input
            v-model="distanceKm"
            type="number"
            min="0"
            step="0.1"
            class="form-input"
            placeholder="e.g. 3.5"
          />
        </div>

        <div v-if="selectedActivity.supportsSteps" class="form-group">
          <label class="form-label">Steps — Optional</label>
          <input
            v-model="steps"
            type="number"
            min="0"
            class="form-input"
            placeholder="e.g. 4500"
          />
        </div>

        <div class="form-group" style="grid-column: span 1">
          <label class="form-label">Notes — Optional</label>
          <input
            v-model="notes"
            type="text"
            class="form-input"
            placeholder="e.g. Morning park round"
          />
        </div>
      </div>

      <!-- Live Estimated Calorie Burn Box -->
      <div class="card-soft">
        <div class="flex-between flex-wrap">
          <div>
            <div class="text-xs text-muted">Estimated Calories Burned</div>
            <div style="font-size: 24px; font-weight: 800; color: var(--green-700); margin-top: 2px">
              {{ calorieEstimate.valid ? `${calorieEstimate.caloriesBurned} kcal` : '—' }}
            </div>
            <div v-if="calorieEstimate.valid" class="text-xs text-secondary mt-1">
              Formula: {{ activeMet }} MET × 3.5 × {{ bodyWeightKg }} kg ÷ 200 × {{ durationMinutes }} min
            </div>
            <div v-else class="text-xs mt-1" style="color: var(--color-warning)">
              {{ calorieEstimate.errors[0] }}
            </div>
          </div>

          <button
            type="submit"
            class="btn btn-primary"
            :disabled="!calorieEstimate.valid"
          >
            Add Activity
          </button>
        </div>
        <p class="text-xs text-muted mt-2">
          Note: MET-based calorie burn is a scientific estimate, not an exact individual measurement.
        </p>
      </div>
    </form>

    <!-- Live Logged Sessions on Selected Date -->
    <div v-if="sessionsForFormDate.length > 0" class="card">
      <div class="flex-between flex-wrap mb-3">
        <div>
          <h3 style="font-size: 16.5px">Logged on {{ sessionDate }}</h3>
          <div class="text-xs text-secondary mt-1">
            {{ summaryForFormDate.sessionCount }} {{ summaryForFormDate.sessionCount === 1 ? 'activity' : 'activities' }} •
            {{ summaryForFormDate.totalDurationMinutes }} min •
            <strong>{{ summaryForFormDate.totalCalories }} kcal burned</strong>
          </div>
        </div>
      </div>
      <div class="grid" style="gap: 10px">
        <ExerciseSessionCard
          v-for="session in sessionsForFormDate"
          :key="session.id"
          :session="session"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tab-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tab-btn {
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-soft);
  background: var(--bg-canvas);
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
}

.tab-btn.active {
  background: var(--green-600);
  color: #ffffff;
  border-color: var(--green-600);
}

.activity-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr));
  gap: 8px;
  max-height: 290px;
  overflow-y: auto;
  padding-right: 2px;
}

.activity-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 11px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-soft);
  background: var(--bg-canvas);
  cursor: pointer;
  transition: all 0.14s ease;
}

.activity-chip:hover {
  background: var(--bg-surface-soft);
}

.activity-chip.active {
  background: var(--bg-accent-soft);
  border-color: var(--green-600);
}

.chip-icon {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 10px;
  background: var(--bg-surface);
  color: var(--green-700);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-soft);
}
</style>
