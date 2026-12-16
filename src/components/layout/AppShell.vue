<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { usePwaInstall } from '@/composables/usePwaInstall'
import { useProfileStore } from '@/stores/profileStore'

const route = useRoute()
const profileStore = useProfileStore()
const { canInstall, isOnline, promptInstall } = usePwaInstall()
const installBannerDismissed = ref(false)

const navItems = [
  { name: 'dashboard', label: 'Dashboard', shortLabel: 'Home', to: '/' },
  { name: 'add-food', label: 'Add Food', shortLabel: 'Add', to: '/add-food' },
  { name: 'history', label: 'Food History', shortLabel: 'History', to: '/history' },
  { name: 'reports', label: 'Nutrition Reports', shortLabel: 'Reports', to: '/reports' },
  { name: 'profile', label: 'User Profile', shortLabel: 'Profile', to: '/profile' },
  { name: 'settings', label: 'Settings', shortLabel: 'Settings', to: '/settings' }
]

const currentTarget = computed(() => profileStore.dailyTargets.calories)
</script>

<template>
  <div class="app-shell">
    <!-- Mobile top bar -->
    <header class="mobile-topbar">
      <router-link to="/" class="brand-mark">
        <span class="brand-icon" aria-hidden="true">N</span>
        <div>
          <div class="brand-title">NutriSattva</div>
          <div class="brand-subtitle">Indian &amp; Global Meal Tracker</div>
        </div>
      </router-link>
      <div class="flex-row" style="gap: 8px">
        <span v-if="!isOnline" class="badge badge-estimated">Offline</span>
        <button
          v-if="canInstall"
          type="button"
          class="btn btn-secondary btn-sm"
          @click="promptInstall"
        >
          Install App
        </button>
        <router-link to="/add-food" class="btn btn-primary btn-sm">+ Log Food</router-link>
      </div>
    </header>

    <!-- Desktop Sidebar -->
    <aside class="app-sidebar" aria-label="Primary Navigation">
      <div>
        <router-link to="/" class="brand-mark">
          <span class="brand-icon" aria-hidden="true">N</span>
          <div>
            <div class="brand-title">NutriSattva</div>
            <div class="brand-subtitle">AI Nutrition Tracker</div>
          </div>
        </router-link>

        <nav class="sidebar-nav">
          <router-link
            v-for="item in navItems"
            :key="item.name"
            :to="item.to"
            class="sidebar-link"
            :class="{ active: route.name === item.name }"
          >
            <svg
              v-if="item.name === 'dashboard'"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <rect x="3" y="3" width="7" height="9" rx="2" />
              <rect x="14" y="3" width="7" height="5" rx="2" />
              <rect x="14" y="12" width="7" height="9" rx="2" />
              <rect x="3" y="16" width="7" height="5" rx="2" />
            </svg>
            <svg
              v-else-if="item.name === 'add-food'"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v8M8 12h8" />
            </svg>
            <svg
              v-else-if="item.name === 'history'"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l3 2" />
            </svg>
            <svg
              v-else-if="item.name === 'reports'"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M4 20h16" />
              <rect x="6" y="12" width="3" height="5" rx="1" />
              <rect x="11" y="7" width="3" height="10" rx="1" />
              <rect x="16" y="4" width="3" height="13" rx="1" />
            </svg>
            <svg
              v-else-if="item.name === 'profile'"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
            </svg>
            <svg
              v-else
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="3" />
              <path
                d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
              />
            </svg>
            <span>{{ item.label }}</span>
          </router-link>
        </nav>
      </div>

      <div class="card-soft">
        <div class="text-xs text-muted">Active Daily Goal</div>
        <div style="font-weight: 700; font-size: 18px; margin-top: 2px">
          {{ currentTarget }} kcal
        </div>
        <div class="text-xs text-secondary mt-2">
          {{ profileStore.profile.name || 'Guest User' }} •
          {{ profileStore.goalLabel }}
        </div>
      </div>
    </aside>

    <!-- Main page outlet -->
    <main class="app-main">
      <div class="app-container">
        <div
          v-if="!isOnline"
          class="alert alert-warning mb-3"
          role="status"
        >
          <strong>Offline Mode</strong>
          <span>
            You are offline. Built-in Indian dishes, recipe calculations, and your saved meal history remain available locally.
          </span>
        </div>

        <div
          v-if="canInstall && !installBannerDismissed"
          class="alert alert-success mb-3 flex-between flex-wrap"
          style="flex-direction: row; align-items: center"
        >
          <div>
            <strong>Install NutriSattva on Android</strong>
            <div class="text-xs">Add NutriSattva to your home screen for full-screen app launch and offline tracking.</div>
          </div>
          <div class="flex-row">
            <button type="button" class="btn btn-primary btn-sm" @click="promptInstall">
              Install App
            </button>
            <button type="button" class="btn btn-outline btn-sm" @click="installBannerDismissed = true">
              Later
            </button>
          </div>
        </div>

        <slot />
      </div>
    </main>

    <!-- Mobile bottom navigation -->
    <nav class="mobile-bottom-nav" aria-label="Mobile Navigation">
      <router-link
        v-for="item in navItems"
        :key="item.name"
        :to="item.to"
        class="mobile-nav-link"
        :class="{ active: route.name === item.name }"
      >
        <span
          style="
            width: 6px;
            height: 6px;
            border-radius: 50%;
            margin-bottom: 2px;
          "
          :style="{ backgroundColor: route.name === item.name ? 'var(--green-600)' : 'transparent' }"
        />
        <span>{{ item.shortLabel }}</span>
      </router-link>
    </nav>
  </div>
</template>
