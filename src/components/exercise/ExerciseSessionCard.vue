<script setup>
import { computed, ref } from 'vue'
import ExerciseIcon from './ExerciseIcon.vue'
import { INTENSITY_LEVELS } from '@/data/exerciseActivities'
import { calculateCaloriesBurned, resolveActivityMet } from '@/services/exerciseCalculator'
import { useExerciseStore } from '@/stores/exerciseStore'
import { formatReadableDate } from '@/utils/dateUtils'

const props = defineProps({
  session: { type: Object, required: true },
  showDate: { type: Boolean, default: false }
})

const emit = defineEmits(['updated', 'deleted'])

const exerciseStore = useExerciseStore()

const isEditing = ref(false)
const confirmDelete = ref(false)
const editError = ref('')

const editForm = ref({
  date: '',
  durationMinutes: 30,
  intensity: 'moderate',
  bodyWeightKg: 60,
  distanceKm: '',
  steps: '',
  notes: ''
})

const matchedActivity = computed(() => {
  return exerciseStore.allActivities.find((a) => a.id === props.session.activityId) || null
})

const editMet = computed(() => {
  if (matchedActivity.value) {
    return resolveActivityMet(matchedActivity.value, editForm.value.intensity)
  }
  return props.session.metValue
})

const editCaloriePreview = computed(() =>
  calculateCaloriesBurned({
    metValue: editMet.value,
    bodyWeightKg: editForm.value.bodyWeightKg,
    durationMinutes: editForm.value.durationMinutes
  })
)

function intensityLabel(id) {
  return INTENSITY_LEVELS.find((l) => l.id === id)?.label || id
}

function startEdit() {
  confirmDelete.value = false
  editError.value = ''
  editForm.value = {
    date: props.session.date,
    durationMinutes: props.session.durationMinutes,
    intensity: props.session.intensity,
    bodyWeightKg: props.session.bodyWeightKg,
    distanceKm: props.session.distanceKm ?? '',
    steps: props.session.steps ?? '',
    notes: props.session.notes || ''
  }
  isEditing.value = true
}

function saveEdit() {
  editError.value = ''
  if (!editCaloriePreview.value.valid) {
    editError.value = editCaloriePreview.value.errors.join(' ')
    return
  }

  try {
    exerciseStore.updateSession(props.session.date, props.session.id, {
      date: editForm.value.date,
      durationMinutes: Number(editForm.value.durationMinutes),
      intensity: editForm.value.intensity,
      bodyWeightKg: Number(editForm.value.bodyWeightKg),
      metValue: editMet.value,
      distanceKm: editForm.value.distanceKm === '' ? null : Number(editForm.value.distanceKm),
      steps: editForm.value.steps === '' ? null : Number(editForm.value.steps),
      notes: editForm.value.notes
    })
    isEditing.value = false
    emit('updated')
  } catch (err) {
    editError.value = err.message || 'Unable to update session.'
  }
}

function confirmAndDelete() {
  exerciseStore.deleteSession(props.session.date, props.session.id)
  confirmDelete.value = false
  emit('deleted')
}
</script>

<template>
  <div class="session-card">
    <div v-if="!isEditing" class="session-row">
      <div class="session-main">
        <div class="session-icon-box" aria-hidden="true">
          <ExerciseIcon :category="session.category" :size="20" />
        </div>
        <div style="min-width: 0; flex: 1">
          <div class="flex-row flex-wrap" style="gap: 6px">
            <strong style="font-size: 14.5px">{{ session.activityName }}</strong>
            <span v-if="session.isCustomActivity" class="badge badge-manual">Custom MET</span>
            <span v-if="showDate" class="badge badge-recipe">
              {{ formatReadableDate(session.date) }}
            </span>
          </div>
          <div class="text-xs text-secondary mt-1">
            {{ session.durationMinutes }} minutes | {{ intensityLabel(session.intensity) }} |
            <strong style="color: var(--green-700)">{{ session.caloriesBurned }} kcal</strong>
          </div>
          <div class="text-xs text-muted mt-1">
            Weight: {{ session.bodyWeightKg }} kg • MET {{ session.metValue }}
            <template v-if="session.distanceKm !== null && session.distanceKm > 0">
              • {{ session.distanceKm }} km
            </template>
            <template v-if="session.steps !== null && session.steps > 0">
              • {{ session.steps.toLocaleString() }} steps
            </template>
          </div>
          <div v-if="session.notes" class="text-xs text-secondary mt-1">
            Note: {{ session.notes }}
          </div>
        </div>
      </div>

      <div class="flex-row flex-wrap" style="gap: 6px">
        <template v-if="!confirmDelete">
          <button type="button" class="btn btn-outline btn-sm" @click="startEdit">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" @click="confirmDelete = true">
            Delete
          </button>
        </template>
        <template v-else>
          <span class="text-xs" style="color: var(--color-danger); font-weight: 600">
            Delete?
          </span>
          <button type="button" class="btn btn-danger btn-sm" @click="confirmAndDelete">
            Confirm
          </button>
          <button type="button" class="btn btn-outline btn-sm" @click="confirmDelete = false">
            Cancel
          </button>
        </template>
      </div>
    </div>

    <!-- Inline Edit Form -->
    <div v-else class="grid" style="gap: 10px">
      <div class="flex-between flex-wrap">
        <strong style="font-size: 14.5px">Edit {{ session.activityName }}</strong>
        <span class="badge badge-verified">
          Est. {{ editCaloriePreview.valid ? editCaloriePreview.caloriesBurned : 0 }} kcal (MET {{ editMet }})
        </span>
      </div>

      <div v-if="editError" class="alert alert-danger">{{ editError }}</div>

      <div class="grid-4" style="gap: 8px">
        <div class="form-group">
          <label class="form-label">Date</label>
          <input v-model="editForm.date" type="date" class="form-input" />
        </div>
        <div class="form-group">
          <label class="form-label">Duration (min)</label>
          <input v-model.number="editForm.durationMinutes" type="number" min="1" max="1440" class="form-input" />
        </div>
        <div class="form-group">
          <label class="form-label">Intensity</label>
          <select v-model="editForm.intensity" class="form-select">
            <option v-for="lvl in INTENSITY_LEVELS" :key="lvl.id" :value="lvl.id">
              {{ lvl.label }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Weight (kg)</label>
          <input v-model.number="editForm.bodyWeightKg" type="number" min="20" max="300" step="0.5" class="form-input" />
        </div>
      </div>

      <div class="grid-3" style="gap: 8px">
        <div v-if="matchedActivity?.supportsDistance || session.distanceKm !== null" class="form-group">
          <label class="form-label">Distance (km)</label>
          <input v-model="editForm.distanceKm" type="number" min="0" step="0.1" class="form-input" placeholder="Optional" />
        </div>
        <div v-if="matchedActivity?.supportsSteps || session.steps !== null" class="form-group">
          <label class="form-label">Steps</label>
          <input v-model="editForm.steps" type="number" min="0" class="form-input" placeholder="Optional" />
        </div>
        <div class="form-group">
          <label class="form-label">Notes</label>
          <input v-model="editForm.notes" type="text" class="form-input" placeholder="Optional notes" />
        </div>
      </div>

      <div class="flex-row" style="justify-content: flex-end">
        <button type="button" class="btn btn-outline btn-sm" @click="isEditing = false">Cancel</button>
        <button type="button" class="btn btn-primary btn-sm" @click="saveEdit">Save Changes</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.session-card {
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--bg-canvas);
  border: 1px solid var(--border-soft);
}

.session-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.session-main {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex: 1 1 220px;
  min-width: 0;
}

.session-icon-box {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 12px;
  background: var(--bg-accent-soft);
  color: var(--green-700);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
