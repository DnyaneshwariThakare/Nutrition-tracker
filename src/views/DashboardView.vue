<script setup>
import { computed } from 'vue'
import CalorieRing from '@/components/dashboard/CalorieRing.vue'
import MacroProgressCard from '@/components/dashboard/MacroProgressCard.vue'
import MealGroupCard from '@/components/dashboard/MealGroupCard.vue'
import WeeklyCalorieChart from '@/components/charts/WeeklyCalorieChart.vue'
import { calculateNetCalories } from '@/services/exerciseCalculator'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useMealStore } from '@/stores/mealStore'
import { useProfileStore } from '@/stores/profileStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { formatReadableDate, parseDateKey, toLocalDateKey } from '@/utils/dateUtils'

const mealStore = useMealStore()
const exerciseStore = useExerciseStore()
const profileStore = useProfileStore()
const settingsStore = useSettingsStore()

const todayKey = toLocalDateKey()
const isToday = computed(() => mealStore.selectedDate === todayKey)

function shiftSelectedDate(deltaDays) {
  const current = parseDateKey(mealStore.selectedDate)
  current.setDate(current.getDate() + deltaDays)
  mealStore.setSelectedDate(toLocalDateKey(current))
}

const summary = computed(() => mealStore.progressSummary)
const totals = computed(() => mealStore.dailyTotals)
const exerciseToday = computed(() => exerciseStore.getSummaryForDate(mealStore.selectedDate))
const netCaloriesSummary = computed(() =>
  calculateNetCalories(summary.value.calories.consumed, exerciseToday.value.totalCalories)
)
const weeklySummary = computed(() => mealStore.getPeriodSummary(7, mealStore.selectedDate))

const macroCards = computed(() => [
  {
    key: 'protein',
    label: 'Protein',
    color: 'var(--color-protein)',
    softBg: 'var(--color-protein-soft)',
    ...summary.value.protein
  },
  {
    key: 'carbs',
    label: 'Carbohydrates',
    color: 'var(--color-carbs)',
    softBg: 'var(--color-carbs-soft)',
    ...summary.value.carbs
  },
  {
    key: 'fat',
    label: 'Total Fats',
    color: 'var(--color-fats)',
    softBg: 'var(--color-fats-soft)',
    ...summary.value.fat
  },
  {
    key: 'fibre',
    label: 'Dietary Fibre',
    color: 'var(--color-fibre)',
    softBg: 'var(--color-fibre-soft)',
    ...summary.value.fibre
  }
])
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Daily Nutrition Dashboard</h1>
        <p class="page-subtitle">
          {{ formatReadableDate(mealStore.selectedDate) }}
          <span v-if="isToday" class="badge badge-verified" style="margin-left: 6px">Today</span>
        </p>
      </div>

      <div class="flex-row flex-wrap date-switcher">
        <button
          type="button"
          class="btn btn-outline btn-sm"
          aria-label="Previous day"
          @click="shiftSelectedDate(-1)"
        >
          ‹
        </button>
        <input
          :value="mealStore.selectedDate"
          type="date"
          class="form-input"
          style="width: auto"
          aria-label="Select date"
          @change="mealStore.setSelectedDate($event.target.value)"
        />
        <button
          type="button"
          class="btn btn-outline btn-sm"
          aria-label="Next day"
          @click="shiftSelectedDate(1)"
        >
          ›
        </button>
        <button
          v-if="!isToday"
          type="button"
          class="btn btn-secondary btn-sm"
          @click="mealStore.setSelectedDate(todayKey)"
        >
          Today
        </button>
        <router-link to="/add-food" class="btn btn-primary desktop-only-cta">+ Log Food</router-link>
      </div>
    </div>

    <!-- Hero Calorie Progress Card -->
    <div class="card hero-card">
      <div class="hero-left">
        <CalorieRing
          :consumed="summary.calories.consumed"
          :target="summary.calories.target"
          :remaining="summary.calories.remaining"
        />
        <div class="hero-stats">
          <div class="stat-pill">
            <span class="text-xs text-muted">Daily Calorie Target</span>
            <strong class="stat-val">{{ summary.calories.target }} kcal</strong>
          </div>
          <div class="stat-pill">
            <span class="text-xs text-muted">Food Consumed</span>
            <strong class="stat-val" style="color: var(--green-700)">
              {{ netCaloriesSummary.consumed }} kcal
            </strong>
          </div>
          <div class="stat-pill">
            <span class="text-xs text-muted">Exercise Burned (Est.)</span>
            <strong class="stat-val" style="color: var(--color-protein)">
              {{ netCaloriesSummary.burned }} kcal
            </strong>
            <router-link
              to="/exercise?tab=log"
              class="text-xs"
              style="color: var(--green-700); font-weight: 600; text-decoration: underline"
            >
              {{ exerciseToday.sessionCount > 0 ? `${exerciseToday.sessionCount} activity (${exerciseToday.totalDurationMinutes}m)` : '+ Log Exercise' }}
            </router-link>
          </div>
          <div class="stat-pill">
            <span class="text-xs text-muted">Net Calories (Food − Exercise)</span>
            <strong class="stat-val">{{ netCaloriesSummary.netCalories }} kcal</strong>
          </div>
          <div class="stat-pill">
            <span class="text-xs text-muted">
              {{ summary.calories.isOver ? 'Over Target By' : 'Remaining vs Target' }}
            </span>
            <strong
              class="stat-val"
              :style="{ color: summary.calories.isOver ? 'var(--color-warning)' : 'var(--text-primary)' }"
            >
              {{ Math.abs(summary.calories.remaining) }} kcal
            </strong>
          </div>
        </div>
      </div>

      <div v-if="settingsStore.settings.showMicronutrients" class="hero-micros">
        <div class="text-xs text-muted" style="font-weight: 600; margin-bottom: 8px">
          Additional Daily Nutrients
        </div>
        <div class="micro-grid">
          <div class="micro-item">
            <span class="text-xs text-muted">Sugar</span>
            <strong>{{ totals.sugar }} g</strong>
          </div>
          <div class="micro-item">
            <span class="text-xs text-muted">Sodium</span>
            <strong>{{ totals.sodium }} mg</strong>
          </div>
          <div class="micro-item">
            <span class="text-xs text-muted">Calcium</span>
            <strong>{{ totals.calcium }} mg</strong>
          </div>
          <div class="micro-item">
            <span class="text-xs text-muted">Iron</span>
            <strong>{{ totals.iron }} mg</strong>
          </div>
          <div class="micro-item">
            <span class="text-xs text-muted">Vitamin C</span>
            <strong>{{ totals.vitaminC }} mg</strong>
          </div>
          <div class="micro-item">
            <span class="text-xs text-muted">Potassium</span>
            <strong>{{ totals.potassium }} mg</strong>
          </div>
        </div>
      </div>
    </div>

    <!-- Macro Progress Grid -->
    <div class="grid-4 mt-4">
      <MacroProgressCard
        v-for="macro in macroCards"
        :key="macro.key"
        :label="macro.label"
        :consumed="macro.consumed"
        :target="macro.target"
        :remaining="macro.remaining"
        :percent="macro.percent"
        :is-over="macro.isOver"
        :color="macro.color"
        :soft-bg="macro.softBg"
      />
    </div>

    <!-- Meal-wise Tracker & 7-Day Trend -->
    <div class="dashboard-columns mt-4">
      <section class="grid" aria-label="Meals for selected day">
        <div class="flex-between">
          <h2 style="font-size: 19px">Meals Today</h2>
          <span class="text-xs text-muted">Click + Add on any meal to log food</span>
        </div>

        <MealGroupCard
          v-for="meal in mealStore.mealGroups"
          :key="meal.id"
          :meal="meal"
          :date-key="mealStore.selectedDate"
        />
      </section>

      <aside class="grid" style="align-content: start">
        <div class="card">
          <div class="flex-between mb-3">
            <div>
              <h3 style="font-size: 17px">7-Day Calorie Trend</h3>
              <p class="text-xs text-muted mt-1">
                Avg {{ weeklySummary.averages.calories }} kcal • {{ weeklySummary.averages.protein }}g protein/day
              </p>
            </div>
            <router-link to="/reports" class="btn btn-outline btn-sm">Full Report</router-link>
          </div>
          <WeeklyCalorieChart
            :daily-series="weeklySummary.dailySeries"
            :target-calories="profileStore.dailyTargets.calories"
          />
        </div>

        <div class="card-soft">
          <strong style="font-size: 14px">Indian Homemade Thali Tip</strong>
          <p class="text-xs text-secondary mt-2">
            Use the AI Photo scanner or Indian Recipe Calculator to break down multi-item thalis (chapati, dal, sabji, curd) into transparent ingredient weights.
          </p>
          <div class="mt-3">
            <router-link to="/add-food" class="btn btn-secondary btn-sm">Open Add Food</router-link>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.hero-card {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.hero-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.hero-stats {
  flex: 1 1 200px;
  min-width: 0;
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
}

.stat-pill {
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--bg-surface-soft);
  border: 1px solid var(--border-soft);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.stat-val {
  font-family: var(--font-display);
  font-size: 19px;
  font-weight: 700;
}

.hero-micros {
  border-top: 1px solid var(--border-soft);
  padding-top: 14px;
}

.micro-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(105px, 1fr));
  gap: 10px;
}

.micro-item {
  background: var(--bg-canvas);
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  font-size: 13px;
}

.dashboard-columns {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
}

.dashboard-columns > * {
  min-width: 0;
}

@media (min-width: 1024px) {
  .dashboard-columns {
    grid-template-columns: 1.45fr 1fr;
  }
}
</style>
