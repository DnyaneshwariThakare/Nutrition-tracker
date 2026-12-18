<script setup>
import { computed, ref } from 'vue'
import ExerciseSessionCard from './ExerciseSessionCard.vue'
import { EXERCISE_CATEGORIES } from '@/data/exerciseActivities'
import { summarizeExerciseSessions } from '@/services/exerciseCalculator'
import { useExerciseStore } from '@/stores/exerciseStore'
import { toLocalDateKey } from '@/utils/dateUtils'

const exerciseStore = useExerciseStore()

const range = ref('30d')
const startDate = ref(toLocalDateKey())
const endDate = ref(toLocalDateKey())
const category = ref('all')
const query = ref('')

const filteredSessions = computed(() =>
  exerciseStore.filterSessions({
    range: range.value,
    startDate: startDate.value,
    endDate: endDate.value,
    category: category.value,
    query: query.value
  })
)

const filteredSummary = computed(() => summarizeExerciseSessions(filteredSessions.value))
</script>

<template>
  <div class="grid">
    <!-- Filters -->
    <div class="card">
      <h3 style="font-size: 17px">Filter Exercise History</h3>
      <div class="grid-3 mt-3">
        <div class="form-group">
          <label class="form-label">Date Range</label>
          <select v-model="range" class="form-select">
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="all">All Time</option>
            <option value="custom">Custom Date Range</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Activity Category</label>
          <select v-model="category" class="form-select">
            <option value="all">All Categories</option>
            <option v-for="cat in EXERCISE_CATEGORIES" :key="cat.id" :value="cat.id">
              {{ cat.label }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Search Activity</label>
          <input
            v-model="query"
            type="search"
            class="form-input"
            placeholder="e.g. Walking, Cricket, Yoga..."
          />
        </div>
      </div>

      <div v-if="range === 'custom'" class="grid-2 mt-3">
        <div class="form-group">
          <label class="form-label">From Date</label>
          <input v-model="startDate" type="date" class="form-input" />
        </div>
        <div class="form-group">
          <label class="form-label">To Date</label>
          <input v-model="endDate" type="date" class="form-input" />
        </div>
      </div>
    </div>

    <!-- Filtered Summary Strip -->
    <div class="grid-4">
      <div class="card">
        <div class="text-xs text-muted">Matching Sessions</div>
        <div style="font-size: 21px; font-weight: 800; margin-top: 3px">
          {{ filteredSummary.sessionCount }}
        </div>
      </div>
      <div class="card">
        <div class="text-xs text-muted">Calories Burned</div>
        <div style="font-size: 21px; font-weight: 800; color: var(--green-700); margin-top: 3px">
          {{ filteredSummary.totalCalories }} kcal
        </div>
      </div>
      <div class="card">
        <div class="text-xs text-muted">Total Duration</div>
        <div style="font-size: 21px; font-weight: 800; margin-top: 3px">
          {{ filteredSummary.totalDurationMinutes }} min
        </div>
      </div>
      <div class="card">
        <div class="text-xs text-muted">Total Distance</div>
        <div style="font-size: 21px; font-weight: 800; margin-top: 3px">
          {{ filteredSummary.totalDistanceKm }} km
        </div>
      </div>
    </div>

    <!-- Results List -->
    <div v-if="filteredSessions.length === 0" class="card empty-state">
      <strong>No exercise sessions match your filters</strong>
      <p class="text-sm text-muted mt-2">
        Try expanding the date range or log a new physical activity.
      </p>
    </div>

    <div v-else class="grid" style="gap: 10px">
      <ExerciseSessionCard
        v-for="session in filteredSessions"
        :key="session.id"
        :session="session"
        :show-date="true"
      />
    </div>
  </div>
</template>
