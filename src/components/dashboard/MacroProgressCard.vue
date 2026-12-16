<script setup>
defineProps({
  label: { type: String, required: true },
  consumed: { type: Number, required: true },
  target: { type: Number, required: true },
  remaining: { type: Number, required: true },
  percent: { type: Number, required: true },
  isOver: { type: Boolean, default: false },
  unit: { type: String, default: 'g' },
  color: { type: String, default: 'var(--green-500)' },
  softBg: { type: String, default: 'var(--bg-surface-soft)' }
})
</script>

<template>
  <div class="card macro-card">
    <div class="flex-between">
      <span class="macro-label">{{ label }}</span>
      <span class="macro-pct" :style="{ backgroundColor: softBg, color }">{{ percent }}%</span>
    </div>

    <div class="macro-values">
      <span class="macro-consumed">{{ consumed }}{{ unit }}</span>
      <span class="text-xs text-muted">/ {{ target }}{{ unit }}</span>
    </div>

    <div class="progress-track">
      <div
        class="progress-fill"
        :style="{
          width: `${Math.min(100, percent)}%`,
          backgroundColor: isOver ? 'var(--color-warning)' : color
        }"
      />
    </div>

    <div class="text-xs text-secondary mt-2">
      <template v-if="isOver">
        {{ Math.abs(remaining) }}{{ unit }} over daily target
      </template>
      <template v-else>
        {{ remaining }}{{ unit }} remaining
      </template>
    </div>
  </div>
</template>

<style scoped>
.macro-card {
  padding: 16px;
}

.macro-label {
  font-weight: 600;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.macro-pct {
  font-size: 11.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: var(--radius-pill);
}

.macro-values {
  display: flex;
  align-items: baseline;
  gap: 5px;
  margin: 8px 0 10px;
}

.macro-consumed {
  font-family: var(--font-display);
  font-size: 21px;
  font-weight: 700;
}
</style>
