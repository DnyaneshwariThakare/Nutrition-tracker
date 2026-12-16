<script setup>
import { computed } from 'vue'

const props = defineProps({
  consumed: { type: Number, required: true },
  target: { type: Number, required: true },
  remaining: { type: Number, required: true }
})

const radius = 68
const circumference = 2 * Math.PI * radius

const clampedPercent = computed(() => {
  if (props.target <= 0) return 0
  return Math.min(100, Math.round((props.consumed / props.target) * 100))
})

const strokeOffset = computed(() => {
  return circumference - (clampedPercent.value / 100) * circumference
})

const isOver = computed(() => props.consumed > props.target)
</script>

<template>
  <div class="calorie-ring-wrap">
    <svg width="168" height="168" viewBox="0 0 168 168" role="img" :aria-label="`${consumed} of ${target} kcal consumed`">
      <circle
        cx="84"
        cy="84"
        :r="radius"
        fill="none"
        stroke="var(--bg-surface-soft)"
        stroke-width="14"
      />
      <circle
        cx="84"
        cy="84"
        :r="radius"
        fill="none"
        :stroke="isOver ? 'var(--color-warning)' : 'var(--green-500)'"
        stroke-width="14"
        stroke-linecap="round"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="strokeOffset"
        transform="rotate(-90 84 84)"
        style="transition: stroke-dashoffset 0.4s ease"
      />
    </svg>
    <div class="calorie-ring-center">
      <div class="text-xs text-muted">{{ isOver ? 'Over Target' : 'Remaining' }}</div>
      <div class="calorie-ring-number" :style="{ color: isOver ? 'var(--color-warning)' : 'var(--text-primary)' }">
        {{ Math.abs(remaining) }}
      </div>
      <div class="text-xs text-secondary">kcal</div>
    </div>
  </div>
</template>

<style scoped>
.calorie-ring-wrap {
  position: relative;
  width: 168px;
  height: 168px;
  flex-shrink: 0;
}

.calorie-ring-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.calorie-ring-number {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 800;
  line-height: 1.1;
}
</style>
