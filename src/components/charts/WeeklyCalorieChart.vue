<script setup>
import { computed } from 'vue'
import { formatShortDay } from '@/utils/dateUtils'

const props = defineProps({
  dailySeries: { type: Array, required: true },
  targetCalories: { type: Number, required: true }
})

const chartWidth = 640
const chartHeight = 210
const padLeft = 42
const padRight = 16
const padTop = 18
const padBottom = 34

const maxCal = computed(() => {
  const maxVal = Math.max(props.targetCalories, ...props.dailySeries.map((d) => d.calories), 500)
  return Math.ceil(maxVal / 250) * 250
})

const plotHeight = chartHeight - padTop - padBottom
const plotWidth = chartWidth - padLeft - padRight

const targetY = computed(() => {
  const ratio = props.targetCalories / maxCal.value
  return padTop + plotHeight * (1 - ratio)
})

const bars = computed(() => {
  const count = props.dailySeries.length || 1
  const slotWidth = plotWidth / count
  const barWidth = Math.min(34, slotWidth * 0.58)

  return props.dailySeries.map((day, idx) => {
    const ratio = day.calories / maxCal.value
    const barHeight = Math.max(2, plotHeight * ratio)
    const x = padLeft + idx * slotWidth + (slotWidth - barWidth) / 2
    const y = padTop + plotHeight - barHeight
    return {
      ...day,
      x,
      y,
      barWidth,
      barHeight: day.calories > 0 ? barHeight : 0,
      label: formatShortDay(day.dateKey),
      isOver: day.calories > props.targetCalories
    }
  })
})
</script>

<template>
  <div class="chart-wrap">
    <svg
      :viewBox="`0 0 ${chartWidth} ${chartHeight}`"
      class="chart-svg"
      role="img"
      aria-label="Daily calorie consumption bar chart"
    >
      <!-- Horizontal grid lines -->
      <g v-for="frac in [0, 0.25, 0.5, 0.75, 1]" :key="frac">
        <line
          :x1="padLeft"
          :x2="chartWidth - padRight"
          :y1="padTop + plotHeight * (1 - frac)"
          :y2="padTop + plotHeight * (1 - frac)"
          stroke="var(--border-soft)"
          stroke-dasharray="3 3"
        />
        <text
          :x="padLeft - 6"
          :y="padTop + plotHeight * (1 - frac) + 4"
          text-anchor="end"
          font-size="10.5"
          fill="var(--text-muted)"
        >
          {{ Math.round(maxCal * frac) }}
        </text>
      </g>

      <!-- Target line -->
      <line
        :x1="padLeft"
        :x2="chartWidth - padRight"
        :y1="targetY"
        :y2="targetY"
        stroke="var(--green-700)"
        stroke-width="1.5"
        stroke-dasharray="5 4"
      />
      <text
        :x="chartWidth - padRight"
        :y="targetY - 5"
        text-anchor="end"
        font-size="10"
        font-weight="600"
        fill="var(--green-700)"
      >
        Target {{ targetCalories }} kcal
      </text>

      <!-- Bars -->
      <g v-for="bar in bars" :key="bar.dateKey">
        <rect
          v-if="bar.barHeight > 0"
          :x="bar.x"
          :y="bar.y"
          :width="bar.barWidth"
          :height="bar.barHeight"
          rx="6"
          :fill="bar.isOver ? 'var(--color-warning)' : 'var(--green-500)'"
        >
          <title>{{ bar.dateKey }}: {{ bar.calories }} kcal ({{ bar.protein }}g protein)</title>
        </rect>
        <text
          v-if="bar.calories > 0"
          :x="bar.x + bar.barWidth / 2"
          :y="bar.y - 5"
          text-anchor="middle"
          font-size="10"
          font-weight="600"
          fill="var(--text-secondary)"
        >
          {{ bar.calories }}
        </text>
        <text
          :x="bar.x + bar.barWidth / 2"
          :y="chartHeight - 10"
          text-anchor="middle"
          font-size="10.5"
          fill="var(--text-muted)"
        >
          {{ bar.label }}
        </text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.chart-wrap {
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.chart-svg {
  width: 100%;
  max-width: 100%;
  height: auto;
  display: block;
}
</style>
