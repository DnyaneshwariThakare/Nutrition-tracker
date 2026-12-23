<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import WeeklyCalorieChart from '@/components/charts/WeeklyCalorieChart.vue'
import AddExercisePanel from '@/components/exercise/AddExercisePanel.vue'
import CustomActivityPanel from '@/components/exercise/CustomActivityPanel.vue'
import ExerciseHistoryPanel from '@/components/exercise/ExerciseHistoryPanel.vue'
import ExerciseSessionCard from '@/components/exercise/ExerciseSessionCard.vue'
import { useExerciseStore } from '@/stores/exerciseStore'
import { formatReadableDate, toLocalDateKey } from '@/utils/dateUtils'

const route = useRoute()
const exerciseStore = useExerciseStore()

const activeTab = ref(
  ['dashboard', 'log', 'history', 'custom'].includes(String(route.query.tab))
    ? String(route.query.tab)
    : 'dashboard'
)

watch(
  () => route.query.tab,
  (val) => {
    if (['dashboard', 'log', 'history', 'custom'].includes(String(val))) {
      activeTab.value = String(val)
    }
  }
)

const todayKey = toLocalDateKey()
const isToday = computed(() => exerciseStore.selectedDate === todayKey)
const todaySummary = computed(() => exerciseStore.selectedDaySummary)
const weeklySummary = computed(() => exerciseStore.weeklySummary)
const monthlySummary = computed(() => exerciseStore.monthlySummary)

const maxMonthlyBreakdownCal = computed(() => {
  const first = monthlySummary.value.activityBreakdown[0]
  return first ? Math.max(1, first.calories) : 1
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Exercise &amp; Activity</h1>
        <p class="page-subtitle">
          Track workouts, household activity, and estimated calories burned offline using MET values.
        </p>
      </div>

      <div v-if="activeTab === 'dashboard'" class="flex-row flex-wrap">
        <button
          type="button"
          class="btn btn-outline btn-sm"
          aria-label="Previous day"
          @click="exerciseStore.shiftSelectedDate(-1)"
        >
          ‹
        </button>
        <input
          :value="exerciseStore.selectedDate"
          type="date"
          class="form-input"
          style="width: auto"
          aria-label="Select exercise date"
          @change="exerciseStore.setSelectedDate($event.target.value)"
        />
        <button
          type="button"
          class="btn btn-outline btn-sm"
          aria-label="Next day"
          @click="exerciseStore.shiftSelectedDate(1)"
        >
          ›
        </button>
        <button
          v-if="!isToday"
          type="button"
          class="btn btn-secondary btn-sm"
          @click="exerciseStore.setSelectedDate(todayKey)"
        >
          Today
        </button>
        <button type="button" class="btn btn-primary btn-sm" @click="activeTab = 'log'">
          + Log Activity
        </button>
      </div>
    </div>

    <!-- Module Tabs -->
    <div class="tab-bar mb-4" role="tablist">
      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'dashboard' }"
        @click="activeTab = 'dashboard'"
      >
        Exercise Dashboard
      </button>
      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'log' }"
        @click="activeTab = 'log'"
      >
        + Log Exercise
      </button>
      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'history' }"
        @click="activeTab = 'history'"
      >
        Exercise History
      </button>
      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'custom' }"
        @click="activeTab = 'custom'"
      >
        Custom Activities ({{ exerciseStore.customActivities.length }})
      </button>
    </div>

    <!-- TAB 1: EXERCISE DASHBOARD -->
    <div v-if="activeTab === 'dashboard'" class="grid">
      <div class="text-xs text-muted">
        Showing summary for <strong>{{ formatReadableDate(exerciseStore.selectedDate) }}</strong>
        <span v-if="isToday" class="badge badge-verified" style="margin-left: 6px">Today</span>
      </div>

      <!-- Daily Summary Cards -->
      <div class="grid-4">
        <div class="card">
          <div class="text-xs text-muted">Calories Burned</div>
          <div style="font-size: 22px; font-weight: 800; color: var(--green-700); margin-top: 4px">
            {{ todaySummary.totalCalories }} kcal
          </div>
          <div class="text-xs text-muted mt-1">MET estimate</div>
        </div>

        <div class="card">
          <div class="text-xs text-muted">Exercise Duration</div>
          <div style="font-size: 22px; font-weight: 800; margin-top: 4px">
            {{ todaySummary.totalDurationMinutes }} min
          </div>
          <div class="text-xs text-muted mt-1">Total active time</div>
        </div>

        <div class="card">
          <div class="text-xs text-muted">Activities Logged</div>
          <div style="font-size: 22px; font-weight: 800; color: var(--color-protein); margin-top: 4px">
            {{ todaySummary.sessionCount }}
          </div>
          <div class="text-xs text-muted mt-1">Sessions on date</div>
        </div>

        <div class="card">
          <div class="text-xs text-muted">Total Distance</div>
          <div style="font-size: 22px; font-weight: 800; color: var(--color-fibre); margin-top: 4px">
            {{ todaySummary.totalDistanceKm }} km
          </div>
          <div class="text-xs text-muted mt-1">
            {{ todaySummary.totalSteps > 0 ? `${todaySummary.totalSteps.toLocaleString()} steps` : 'Where recorded' }}
          </div>
        </div>
      </div>

      <!-- Today's Exercise List -->
      <div class="card">
        <div class="flex-between flex-wrap mb-3">
          <div>
            <h2 style="font-size: 18px">Activities on {{ formatReadableDate(exerciseStore.selectedDate) }}</h2>
            <p class="text-xs text-muted mt-1">Edit or remove any session; totals update immediately.</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" @click="activeTab = 'log'">
            + Add Activity
          </button>
        </div>

        <div v-if="exerciseStore.selectedDaySessions.length === 0" class="empty-state">
          <strong>No exercise sessions logged for this date</strong>
          <p class="text-sm text-muted mt-2">
            Log walking, yoga, strength training, sports, or household activity to track calories burned.
          </p>
          <div class="mt-3">
            <button type="button" class="btn btn-primary btn-sm" @click="activeTab = 'log'">
              + Log Exercise
            </button>
          </div>
        </div>

        <div v-else class="grid" style="gap: 10px">
          <ExerciseSessionCard
            v-for="session in exerciseStore.selectedDaySessions"
            :key="session.id"
            :session="session"
          />
        </div>
      </div>

      <!-- Weekly & Monthly Overviews -->
      <div class="grid-2">
        <!-- Weekly Overview -->
        <div class="card">
          <h3 style="font-size: 17px">Weekly Overview (Last 7 Days)</h3>
          <div class="grid-3 mt-3" style="gap: 10px">
            <div class="card-soft">
              <div class="text-xs text-muted">Weekly Burn</div>
              <strong>{{ weeklySummary.totalCalories }} kcal</strong>
            </div>
            <div class="card-soft">
              <div class="text-xs text-muted">Total Duration</div>
              <strong>{{ weeklySummary.totalDurationMinutes }} min</strong>
            </div>
            <div class="card-soft">
              <div class="text-xs text-muted">Sessions / Active Days</div>
              <strong>{{ weeklySummary.totalSessions }} / {{ weeklySummary.activeDaysCount }}d</strong>
            </div>
          </div>

          <div class="flex-between flex-wrap text-xs text-secondary mt-3 mb-2">
            <span>Avg per active day: <strong>{{ weeklySummary.averageCaloriesPerActiveDay }} kcal</strong></span>
            <span>
              Top activity:
              <strong>
                {{
                  weeklySummary.mostFrequentActivity
                    ? `${weeklySummary.mostFrequentActivity.name} (${weeklySummary.mostFrequentActivity.count}×)`
                    : '—'
                }}
              </strong>
            </span>
          </div>

          <WeeklyCalorieChart
            :daily-series="weeklySummary.dailySeries"
            :show-target-line="false"
            bar-color="var(--green-600)"
            aria-label="Weekly exercise calories burned bar chart"
          />
        </div>

        <!-- Monthly Overview -->
        <div class="card">
          <h3 style="font-size: 17px">Monthly Overview (Last 30 Days)</h3>
          <div class="grid-3 mt-3" style="gap: 10px">
            <div class="card-soft">
              <div class="text-xs text-muted">30-Day Burn</div>
              <strong>{{ monthlySummary.totalCalories }} kcal</strong>
            </div>
            <div class="card-soft">
              <div class="text-xs text-muted">Total Duration</div>
              <strong>{{ monthlySummary.totalDurationMinutes }} min</strong>
            </div>
            <div class="card-soft">
              <div class="text-xs text-muted">Sessions</div>
              <strong>{{ monthlySummary.totalSessions }}</strong>
            </div>
          </div>

          <div class="flex-between flex-wrap text-xs text-secondary mt-3">
            <span>Active Days: <strong>{{ monthlySummary.activeDaysCount }} / 30</strong></span>
            <span>Consistency: <strong>{{ monthlySummary.consistencyPercent }}%</strong></span>
          </div>

          <div class="mt-3">
            <div class="text-xs text-muted mb-2" style="font-weight: 600">
              Activity-Wise Calorie Breakdown
            </div>
            <div v-if="monthlySummary.activityBreakdown.length === 0" class="text-xs text-muted">
              No sessions logged in the last 30 days.
            </div>
            <div v-else class="grid" style="gap: 8px">
              <div
                v-for="item in monthlySummary.activityBreakdown.slice(0, 6)"
                :key="item.activityName"
              >
                <div class="flex-between text-xs">
                  <strong>{{ item.activityName }}</strong>
                  <span class="text-secondary">
                    {{ item.calories }} kcal • {{ item.durationMinutes }} min ({{ item.sessions }}×)
                  </span>
                </div>
                <div class="progress-track mt-1" style="height: 7px">
                  <div
                    class="progress-fill"
                    style="background: var(--green-500)"
                    :style="{ width: `${Math.round((item.calories / maxMonthlyBreakdownCal) * 100)}%` }"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: LOG EXERCISE -->
    <AddExercisePanel
      v-else-if="activeTab === 'log'"
      @logged="(s) => { exerciseStore.setSelectedDate(s.date); activeTab = 'dashboard' }"
      @open-custom="activeTab = 'custom'"
    />

    <!-- TAB 3: EXERCISE HISTORY -->
    <ExerciseHistoryPanel v-else-if="activeTab === 'history'" />

    <!-- TAB 4: CUSTOM ACTIVITIES -->
    <CustomActivityPanel v-else @use-activity="activeTab = 'log'" />
  </div>
</template>

<style scoped>
.tab-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tab-btn {
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-soft);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}

.tab-btn.active {
  background: var(--green-600);
  color: #ffffff;
  border-color: var(--green-600);
}
</style>
