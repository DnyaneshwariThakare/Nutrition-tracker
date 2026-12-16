<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { MEAL_CATEGORIES, foodHistoryService } from '@/services/foodHistoryService'
import { sumMealEntries } from '@/services/nutritionCalculator'
import { useMealStore } from '@/stores/mealStore'
import { formatReadableDate } from '@/utils/dateUtils'

const router = useRouter()
const mealStore = useMealStore()

const expandedDate = ref('')
const confirmClearAll = ref(false)

const weeklySummary = computed(() => mealStore.getPeriodSummary(7))

const daySummaries = computed(() => {
  return mealStore.loggedDatesDesc.map((dateKey) => {
    const entries = mealStore.allLogs[dateKey] || []
    const totals = sumMealEntries(entries)
    return {
      dateKey,
      entries,
      totals
    }
  })
})

function mealLabel(id) {
  return MEAL_CATEGORIES.find((m) => m.id === id)?.label || id
}

function openOnDashboard(dateKey) {
  mealStore.setSelectedDate(dateKey)
  router.push('/')
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function exportJson() {
  downloadFile(foodHistoryService.exportJsonString(), 'nutrisattva-history.json', 'application/json')
}

function exportCsv() {
  downloadFile(foodHistoryService.exportCsvString(), 'nutrisattva-history.csv', 'text/csv;charset=utf-8;')
}

function handleClearAll() {
  mealStore.clearAllHistory()
  confirmClearAll.value = false
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Food History</h1>
        <p class="page-subtitle">
          Review previous days, check weekly averages, and export or manage your local food diary.
        </p>
      </div>

      <div class="flex-row flex-wrap">
        <button type="button" class="btn btn-outline btn-sm" @click="exportCsv">Export CSV</button>
        <button type="button" class="btn btn-outline btn-sm" @click="exportJson">Export JSON</button>
      </div>
    </div>

    <!-- Weekly Summary Banner -->
    <div class="grid-4 mb-4">
      <div class="card">
        <div class="text-xs text-muted">7-Day Logged Days</div>
        <div style="font-size: 22px; font-weight: 800; margin-top: 4px">
          {{ weeklySummary.loggedDaysCount }} / 7
        </div>
      </div>
      <div class="card">
        <div class="text-xs text-muted">Avg Daily Calories</div>
        <div style="font-size: 22px; font-weight: 800; color: var(--green-700); margin-top: 4px">
          {{ weeklySummary.averages.calories }} kcal
        </div>
      </div>
      <div class="card">
        <div class="text-xs text-muted">Avg Daily Protein</div>
        <div style="font-size: 22px; font-weight: 800; color: var(--color-protein); margin-top: 4px">
          {{ weeklySummary.averages.protein }} g
        </div>
      </div>
      <div class="card">
        <div class="text-xs text-muted">Avg Daily Fibre</div>
        <div style="font-size: 22px; font-weight: 800; color: var(--color-fibre); margin-top: 4px">
          {{ weeklySummary.averages.fibre }} g
        </div>
      </div>
    </div>

    <!-- Daily Logs List -->
    <div v-if="daySummaries.length === 0" class="card empty-state">
      <strong>No food history saved yet</strong>
      <p class="text-sm text-muted mt-2">
        Start logging meals on the Add Food page. Entries are stored locally in your browser.
      </p>
      <div class="mt-3">
        <router-link to="/add-food" class="btn btn-primary btn-sm">+ Log Your First Meal</router-link>
      </div>
    </div>

    <div v-else class="grid">
      <div v-for="day in daySummaries" :key="day.dateKey" class="card">
        <div class="flex-between flex-wrap">
          <div>
            <h3 style="font-size: 16.5px">{{ formatReadableDate(day.dateKey) }}</h3>
            <div class="text-xs text-secondary mt-1">
              {{ day.entries.length }} items •
              <strong>{{ day.totals.calories }} kcal</strong> •
              P {{ day.totals.protein }}g • C {{ day.totals.carbs }}g •
              F {{ day.totals.fat }}g • Fibre {{ day.totals.fibre }}g
            </div>
          </div>

          <div class="flex-row flex-wrap">
            <button
              type="button"
              class="btn btn-outline btn-sm"
              @click="expandedDate = expandedDate === day.dateKey ? '' : day.dateKey"
            >
              {{ expandedDate === day.dateKey ? 'Hide Items' : 'View Items' }}
            </button>
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              @click="openOnDashboard(day.dateKey)"
            >
              Open Day
            </button>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              @click="mealStore.deleteDayHistory(day.dateKey)"
            >
              Delete Day
            </button>
          </div>
        </div>

        <div v-if="expandedDate === day.dateKey" class="mt-3" style="display: grid; gap: 8px">
          <div
            v-for="entry in day.entries"
            :key="entry.id"
            class="card-soft flex-between flex-wrap"
            style="padding: 10px 12px"
          >
            <div>
              <strong style="font-size: 13.5px">{{ entry.name }}</strong>
              <span class="text-xs text-muted" style="margin-left: 8px">
                ({{ mealLabel(entry.mealType) }} • {{ entry.quantity }} {{ entry.unit }} / {{ entry.weightGrams }}g)
              </span>
            </div>
            <div class="text-xs text-secondary">
              {{ entry.nutrition?.calories || 0 }} kcal • P {{ entry.nutrition?.protein || 0 }}g •
              C {{ entry.nutrition?.carbs || 0 }}g • F {{ entry.nutrition?.fat || 0 }}g
            </div>
          </div>
        </div>
      </div>

      <!-- Clear History Footer -->
      <div class="card flex-between flex-wrap">
        <span class="text-sm text-secondary">
          Want to clear all saved food logs from browser localStorage?
        </span>
        <div v-if="!confirmClearAll">
          <button type="button" class="btn btn-danger btn-sm" @click="confirmClearAll = true">
            Clear All History
          </button>
        </div>
        <div v-else class="flex-row">
          <span class="text-xs" style="color: var(--color-danger); font-weight: 600">Are you sure?</span>
          <button type="button" class="btn btn-danger btn-sm" @click="handleClearAll">Yes, Delete All</button>
          <button type="button" class="btn btn-outline btn-sm" @click="confirmClearAll = false">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>
