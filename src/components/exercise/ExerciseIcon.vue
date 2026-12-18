<script setup>
defineProps({
  category: { type: String, default: 'walking-running' },
  size: { type: Number, default: 20 }
})
</script>

<template>
  <svg
    v-if="category === 'walking-running'"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="15" cy="4.5" r="2" />
    <path d="M10 17l-2.5 4.5" />
    <path d="M13 13l3.5 3.5-1 5" />
    <path d="M8.5 11.5L12 8.5l3 2.5 3-1" />
    <path d="M6.5 14l3.5-2.5" />
  </svg>

  <svg
    v-else-if="category === 'yoga-meditation'"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="12" cy="5" r="2" />
    <path d="M12 8v5" />
    <path d="M6 12c2-1.5 4-2 6-2s4 .5 6 2" />
    <path d="M5 18c2-2 4.5-3 7-3s5 1 7 3" />
    <path d="M8 18h8" />
  </svg>

  <svg
    v-else-if="category === 'gym-strength'"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12" />
  </svg>

  <svg
    v-else-if="category === 'sports-games'"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8" />
    <path d="M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8" />
    <path d="M3 12h18" />
  </svg>

  <svg
    v-else-if="category === 'cycling-outdoor'"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="6.5" cy="16.5" r="3.5" />
    <circle cx="17.5" cy="16.5" r="3.5" />
    <path d="M6.5 16.5L10 9h4l3.5 7.5" />
    <path d="M10 9l-2-3H6" />
    <path d="M14 9l1.5-2.5h2" />
  </svg>

  <svg
    v-else
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5 9.5V20h14V9.5" />
    <path d="M9 20v-6h6v6" />
  </svg>
</template>
