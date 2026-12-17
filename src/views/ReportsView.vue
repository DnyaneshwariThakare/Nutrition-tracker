<script setup>
import { computed, ref } from 'vue'
import WeeklyCalorieChart from '@/components/charts/WeeklyCalorieChart.vue'
import { useMealStore } from '@/stores/mealStore'
import { useProfileStore } from '@/stores/profileStore'
import { formatShortDay } from '@/utils/dateUtils'

const mealStore = useMealStore()
const profileStore = useProfileStore()

const selectedWindow = ref(7)
const summary = computed(() => mealStore.getPeriodSummary(selectedWindow.value))

const macroSplit = computed(() => {
  const avg = summary.value.averages
  const pKcal = avg.protein * 4
  const cKcal = avg.carbs * 4
  const fKcal = avg.fat * 9
  const total = pKcal + cKcal + fKcal || 1
  return {
    proteinPct: Math.round((pKcal / total) * 100),
    carbsPct: Math.round((cKcal / total) * 100),
    fatPct: Math.round((fKcal / total) * 100)
  }
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Nutrition Reports</h1>
        <p class="page-subtitle">
          Analyze calorie adherence, average protein, macro distribution, and daily trends.
        </p>
      </div>

      <div class="flex-row">
        <button
          v-for="days in [7, 14, 30]"
          :key="days"
          type="button"
          class="btn btn-sm"
          :class="selectedWindow === days ? 'btn-primary' : 'btn-outline'"
          @click="selectedWindow = days"
        >
          Last {{ days }} Days
        </button>
      </div>
    </div>

    <!-- Averages Summary -->
    <div class="grid-4 mb-4">
      <div class="card">
        <div class="text-xs text-muted">Avg Calories / Logged Day</div>
        <div style="font-size: 22px; font-weight: 800; color: var(--green-700); margin-top: 4px">
          {{ summary.averages.calories }} kcal
        </div>
        <div class="text-xs text-muted mt-1">Target: {{ profileStore.dailyTargets.calories }} kcal</div>
      </div>

      <div class="card">
        <div class="text-xs text-muted">Avg Protein / Day</div>
        <div style="font-size: 22px; font-weight: 800; color: var(--color-protein); margin-top: 4px">
          {{ summary.averages.protein }} g
        </div>
        <div class="text-xs text-muted mt-1">Target: {{ profileStore.dailyTargets.protein }} g</div>
      </div>

      <div class="card">
        <div class="text-xs text-muted">Avg Carbs / Day</div>
        <div style="font-size: 22px; font-weight: 800; color: var(--color-carbs); margin-top: 4px">
          {{ summary.averages.carbs }} g
        </div>
        <div class="text-xs text-muted mt-1">Target: {{ profileStore.dailyTargets.carbs }} g</div>
      </div>

      <div class="card">
        <div class="text-xs text-muted">Avg Fat &amp; Fibre / Day</div>
        <div style="font-size: 20px; font-weight: 800; margin-top: 4px">
          {{ summary.averages.fat }}g / {{ summary.averages.fibre }}g
        </div>
        <div class="text-xs text-muted mt-1">
          Days logged: {{ summary.loggedDaysCount }} / {{ selectedWindow }}
        </div>
      </div>
    </div>

    <!-- Calorie Trend Chart -->
    <div class="card mb-4">
      <h3 class="mb-3" style="font-size: 17px">Calorie Intake vs Daily Target</h3>
      <WeeklyCalorieChart
        :daily-series="summary.dailySeries"
        :target-calories="profileStore.dailyTargets.calories"
      />
    </div>

    <!-- Macro Calorie Distribution Bar -->
    <div class="card mb-4">
      <h3 style="font-size: 17px">Average Macro Energy Split</h3>
      <p class="text-xs text-muted mt-1 mb-3">
        Percentage of average daily calories from protein, carbohydrates, and fats.
      </p>

      <div v-if="summary.loggedDaysCount === 0" class="text-sm text-muted">
        Log at least one meal to view your macro energy breakdown.
      </div>
      <template v-else>
        <div class="split-bar">
          <div class="split-seg" :style="{ width: `${macroSplit.proteinPct}%`, background: 'var(--color-protein)' }" />
          <div class="split-seg" :style="{ width: `${macroSplit.carbsPct}%`, background: 'var(--color-carbs)' }" />
          <div class="split-seg" :style="{ width: `${macroSplit.fatPct}%`, background: 'var(--color-fats)' }" />
        </div>
        <div class="flex-row flex-wrap mt-3" style="gap: 18px">
          <span class="text-sm">
            <strong style="color: var(--color-protein)">Protein:</strong> {{ macroSplit.proteinPct }}% ({{ summary.averages.protein }}g)
          </span>
          <span class="text-sm">
            <strong style="color: var(--color-carbs)">Carbs:</strong> {{ macroSplit.carbsPct }}% ({{ summary.averages.carbs }}g)
          </span>
          <span class="text-sm">
            <strong style="color: var(--color-fats)">Fats:</strong> {{ macroSplit.fatPct }}% ({{ summary.averages.fat }}g)
          </span>
        </div>
      </template>
    </div>

    <!-- Day-by-Day Table -->
    <div class="card">
      <h3 class="mb-3" style="font-size: 17px">Daily Breakdown</h3>
      <div style="width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch">
        <table class="report-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Items</th>
              <th>Calories</th>
              <th>Protein</th>
              <th>Carbs</th>
              <th>Fats</th>
              <th>Fibre</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="day in [...summary.dailySeries].reverse()" :key="day.dateKey">
              <td>{{ formatShortDay(day.dateKey) }} ({{ day.dateKey }})</td>
              <td>{{ day.entryCount }}</td>
              <td><strong>{{ day.calories }} kcal</strong></td>
              <td>{{ day.protein }} g</td>
              <td>{{ day.carbs }} g</td>
              <td>{{ day.fat }} g</td>
              <td>{{ day.fibre }} g</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.split-bar {
  display: flex;
  height: 16px;
  border-radius: var(--radius-pill);
  overflow: hidden;
  background: var(--bg-surface-soft);
}

.split-seg {
  height: 100%;
  transition: width 0.3s ease;
}

.report-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

.report-table th,
.report-table td {
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid var(--border-soft);
  white-space: nowrap;
}

.report-table th {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}
</style>
