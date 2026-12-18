<script setup>
import { ref } from 'vue'
import ExerciseIcon from './ExerciseIcon.vue'
import { EXERCISE_CATEGORIES } from '@/data/exerciseActivities'
import { MAX_MET_VALUE, MIN_MET_VALUE } from '@/services/exerciseCalculator'
import { useExerciseStore } from '@/stores/exerciseStore'

const emit = defineEmits(['useActivity'])

const exerciseStore = useExerciseStore()

const name = ref('')
const category = ref('gym-strength')
const metValue = ref(4.5)
const description = ref('')
const supportsDistance = ref(false)
const supportsSteps = ref(false)

const formError = ref('')
const formSuccess = ref('')
const confirmDeleteId = ref('')

function categoryLabel(catId) {
  return EXERCISE_CATEGORIES.find((c) => c.id === catId)?.label || catId
}

function submitCustomActivity() {
  formError.value = ''
  formSuccess.value = ''

  const cleanName = name.value.trim()
  const numMet = Number(metValue.value)

  if (!cleanName) {
    formError.value = 'Activity name is required.'
    return
  }
  if (!Number.isFinite(numMet) || numMet < MIN_MET_VALUE || numMet > MAX_MET_VALUE) {
    formError.value = `MET value must be between ${MIN_MET_VALUE} and ${MAX_MET_VALUE}.`
    return
  }

  try {
    const created = exerciseStore.addCustomActivity({
      name: cleanName,
      category: category.value,
      metValue: numMet,
      description: description.value.trim(),
      supportsDistance: supportsDistance.value,
      supportsSteps: supportsSteps.value
    })
    formSuccess.value = `Saved custom activity "${created.name}" (MET ${created.metValue}).`
    name.value = ''
    description.value = ''
    metValue.value = 4.5
    supportsDistance.value = false
    supportsSteps.value = false
  } catch (err) {
    formError.value = err.message || 'Could not save custom activity.'
  }
}
</script>

<template>
  <div class="grid-2">
    <!-- Create Custom Activity -->
    <form class="card grid" style="align-content: start" @submit.prevent="submitCustomActivity">
      <div>
        <h3 style="font-size: 17px">Create Custom Activity</h3>
        <p class="text-xs text-secondary mt-1">
          Add an activity not in the predefined Compendium list. Custom activities are labeled as user-defined MET estimates.
        </p>
      </div>

      <div v-if="formError" class="alert alert-danger">{{ formError }}</div>
      <div v-if="formSuccess" class="alert alert-success">{{ formSuccess }}</div>

      <div class="form-group">
        <label class="form-label">Activity Name *</label>
        <input
          v-model="name"
          type="text"
          class="form-input"
          placeholder="e.g. Mallakhamb, Kettlebell Flow, Skating"
          required
        />
      </div>

      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Category *</label>
          <select v-model="category" class="form-select">
            <option v-for="cat in EXERCISE_CATEGORIES" :key="cat.id" :value="cat.id">
              {{ cat.label }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">MET Value ({{ MIN_MET_VALUE }}–{{ MAX_MET_VALUE }}) *</label>
          <input
            v-model.number="metValue"
            type="number"
            :min="MIN_MET_VALUE"
            :max="MAX_MET_VALUE"
            step="0.1"
            class="form-input"
            required
          />
        </div>
      </div>

      <div class="card-soft text-xs text-secondary">
        <strong>MET Reference Guide:</strong> Light (1.5–3.0) • Moderate (3.5–6.0) • Vigorous (7.0–12.0)
      </div>

      <div class="form-group">
        <label class="form-label">Description</label>
        <input
          v-model="description"
          type="text"
          class="form-input"
          placeholder="Short description of intensity or routine"
        />
      </div>

      <div class="flex-row flex-wrap">
        <label class="flex-row text-xs" style="cursor: pointer">
          <input v-model="supportsDistance" type="checkbox" />
          <span>Track Distance (km)</span>
        </label>
        <label class="flex-row text-xs" style="cursor: pointer">
          <input v-model="supportsSteps" type="checkbox" />
          <span>Track Steps</span>
        </label>
      </div>

      <div style="display: flex; justify-content: flex-end">
        <button type="submit" class="btn btn-primary">Save Custom Activity</button>
      </div>
    </form>

    <!-- Saved Custom Activities List -->
    <div class="card">
      <h3 style="font-size: 17px">Your Custom Activities</h3>
      <p class="text-xs text-muted mt-1 mb-3">
        Stored locally on this device and available offline when logging exercise.
      </p>

      <div v-if="exerciseStore.customActivities.length === 0" class="empty-state">
        <strong>No custom activities yet</strong>
        <p class="text-xs text-muted mt-2">
          Create one on the left and it will appear automatically in your activity picker.
        </p>
      </div>

      <div v-else class="grid" style="gap: 10px">
        <div
          v-for="act in exerciseStore.customActivities"
          :key="act.id"
          class="card-soft flex-between flex-wrap"
        >
          <div class="flex-row" style="min-width: 0; flex: 1">
            <ExerciseIcon :category="act.category" :size="20" />
            <div style="min-width: 0">
              <div class="flex-row flex-wrap" style="gap: 6px">
                <strong style="font-size: 14px">{{ act.name }}</strong>
                <span class="badge badge-manual">User MET {{ act.metValue }}</span>
              </div>
              <div class="text-xs text-muted mt-1">
                {{ categoryLabel(act.category) }}
                <template v-if="act.description"> • {{ act.description }}</template>
              </div>
            </div>
          </div>

          <div class="flex-row" style="gap: 6px">
            <button type="button" class="btn btn-secondary btn-sm" @click="emit('useActivity', act)">
              Log
            </button>
            <template v-if="confirmDeleteId !== act.id">
              <button
                type="button"
                class="btn btn-danger btn-sm"
                @click="confirmDeleteId = act.id"
              >
                Delete
              </button>
            </template>
            <template v-else>
              <button
                type="button"
                class="btn btn-danger btn-sm"
                @click="
                  exerciseStore.deleteCustomActivity(act.id);
                  confirmDeleteId = ''
                "
              >
                Confirm
              </button>
              <button
                type="button"
                class="btn btn-outline btn-sm"
                @click="confirmDeleteId = ''"
              >
                Cancel
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
