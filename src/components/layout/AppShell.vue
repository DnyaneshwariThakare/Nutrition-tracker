<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import NavIcon from '@/components/layout/NavIcon.vue'
import { usePwaInstall } from '@/composables/usePwaInstall'
import { useToast } from '@/composables/useToast'
import { useProfileStore } from '@/stores/profileStore'

const route = useRoute()
const profileStore = useProfileStore()
const { toast, dismissToast } = useToast()
const { canInstall, isOnline, updateAvailable, apkDownloadUrl, promptInstall, applyUpdate } =
  usePwaInstall()
const installBannerDismissed = ref(false)

const navItems = [
  { name: 'dashboard', label: 'Dashboard', shortLabel: 'Home', to: '/' },
  { name: 'add-food', label: 'Add Food', shortLabel: 'Food', to: '/add-food' },
  { name: 'exercise', label: 'Exercise & Activity', shortLabel: 'Exercise', to: '/exercise' },
  { name: 'history', label: 'Food History', shortLabel: 'History', to: '/history' },
  { name: 'reports', label: 'Nutrition Reports', shortLabel: 'Reports', to: '/reports' },
  { name: 'profile', label: 'User Profile', shortLabel: 'Profile', to: '/profile' },
  { name: 'settings', label: 'Settings', shortLabel: 'Settings', to: '/settings' }
]

const mobileTabItems = navItems.filter(
  (item) => item.name !== 'settings' && item.name !== 'profile'
)

const currentPageTitle = computed(() => route.meta?.title || 'NutriSattva')
const currentTarget = computed(() => profileStore.dailyTargets.calories)
</script>

<template>
  <div class="app-shell">
    <!-- Mobile Android App Bar -->
    <header class="mobile-topbar">
      <div class="brand-mark">
        <router-link to="/" class="brand-icon" aria-label="NutriSattva Home">N</router-link>
        <div>
          <div class="brand-title">{{ currentPageTitle }}</div>
          <div class="brand-subtitle">Target {{ currentTarget }} kcal</div>
        </div>
      </div>

      <div class="flex-row" style="gap: 6px">
        <span v-if="!isOnline" class="badge badge-estimated">Offline</span>
        <button
          v-if="canInstall"
          type="button"
          class="btn btn-secondary btn-sm"
          style="padding: 5px 9px; font-size: 11.5px"
          title="Install Chrome Web App (PWA)"
          @click="promptInstall"
        >
          Install Web App
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :class="updateAvailable ? 'btn-primary' : 'btn-outline'"
          :disabled="!updateAvailable"
          style="padding: 5px 10px; font-size: 11.5px"
          :title="updateAvailable ? 'Update Web App Now' : 'Web App is up to date'"
          @click="applyUpdate"
        >
          {{ updateAvailable ? 'Update Web App' : 'Up to date' }}
        </button>
        <router-link
          to="/profile"
          class="mobile-topbar-icon"
          :class="{ active: route.name === 'profile' }"
          aria-label="User Profile"
          title="User Profile"
        >
          <NavIcon name="profile" :size="20" />
        </router-link>
        <router-link
          to="/settings"
          class="mobile-topbar-icon"
          :class="{ active: route.name === 'settings' }"
          aria-label="Settings"
          title="Settings"
        >
          <NavIcon name="settings" :size="20" />
        </router-link>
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
            <NavIcon :name="item.name" :size="19" />
            <span>{{ item.label }}</span>
          </router-link>
        </nav>
      </div>

      <div class="grid" style="gap: 10px">
        <div class="card-soft">
          <div class="flex-between" style="gap: 8px">
            <span class="text-xs text-muted">Web App</span>
            <span class="badge" :class="updateAvailable ? 'badge-verified' : 'badge-recipe'">
              {{ updateAvailable ? 'Update Ready' : 'Up to date' }}
            </span>
          </div>
          <button
            type="button"
            class="btn btn-sm mt-2"
            :class="updateAvailable ? 'btn-primary' : 'btn-outline'"
            :disabled="!updateAvailable"
            style="width: 100%"
            @click="applyUpdate"
          >
            {{ updateAvailable ? 'Update Web App Now' : 'Update Web App' }}
          </button>
          <a
            :href="apkDownloadUrl"
            target="_blank"
            rel="noopener"
            download="NutriSattva.apk"
            class="btn btn-secondary btn-sm mt-2"
            style="width: 100%"
          >
            Download Android (.apk)
          </a>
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
      </div>
    </aside>

    <!-- Main page outlet -->
    <main class="app-main">
      <div class="app-container">
        <div v-if="!isOnline" class="alert alert-warning mb-3" role="status">
          <strong>Offline Mode</strong>
          <span>
            You are offline. Built-in Indian dishes, recipe calculations, and your saved meal history remain available locally.
          </span>
        </div>

        <div
          v-if="updateAvailable"
          class="alert alert-info mb-3 flex-between flex-wrap"
          style="flex-direction: row; align-items: center"
        >
          <div>
            <strong>Update Available</strong>
            <div class="text-xs">A newer version of NutriSattva is ready. Your saved meal history stays intact.</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" @click="applyUpdate">
            Refresh Now
          </button>
        </div>

        <div
          v-if="canInstall && !installBannerDismissed"
          class="alert alert-success mb-3 flex-between flex-wrap"
          style="flex-direction: row; align-items: center"
        >
          <div>
            <strong>Install NutriSattva (Web App or Android APK)</strong>
            <div class="text-xs">
              Install as a Chrome Web App (auto-updates) or download the Android .apk installer.
            </div>
          </div>
          <div class="flex-row flex-wrap">
            <button type="button" class="btn btn-primary btn-sm" @click="promptInstall">
              Install Web App
            </button>
            <a
              :href="apkDownloadUrl"
              target="_blank"
              rel="noopener"
              download="NutriSattva.apk"
              class="btn btn-secondary btn-sm"
            >
              Download APK
            </a>
            <button
              type="button"
              class="btn btn-outline btn-sm"
              @click="installBannerDismissed = true"
            >
              Later
            </button>
          </div>
        </div>

        <slot />
      </div>
    </main>

    <!-- Android Floating Action Button (FAB) -->
    <router-link
      v-if="route.name !== 'add-food'"
      to="/add-food"
      class="mobile-fab"
      aria-label="Log Food"
      title="Log Food"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
    </router-link>

    <!-- Android Material 3 Bottom Navigation Bar -->
    <nav class="mobile-bottom-nav" aria-label="Mobile Navigation">
      <router-link
        v-for="item in mobileTabItems"
        :key="item.name"
        :to="item.to"
        class="mobile-nav-link"
        :class="{ active: route.name === item.name }"
      >
        <span class="mobile-nav-pill">
          <NavIcon :name="item.name" :size="20" />
        </span>
        <span class="mobile-nav-text">{{ item.shortLabel }}</span>
      </router-link>
    </nav>

    <!-- Fixed Global Feedback Toast -->
    <div v-if="toast.visible" class="app-toast" role="status" aria-live="polite">
      <div class="app-toast-icon" aria-hidden="true">✓</div>
      <div style="flex: 1; min-width: 0">
        <div class="app-toast-title">{{ toast.title }}</div>
        <div v-if="toast.subtitle" class="app-toast-sub">{{ toast.subtitle }}</div>
      </div>
      <router-link
        v-if="toast.actionTo && toast.actionLabel"
        :to="toast.actionTo"
        class="btn btn-secondary btn-sm"
        @click="dismissToast"
      >
        {{ toast.actionLabel }}
      </router-link>
      <button
        type="button"
        class="app-toast-close"
        aria-label="Dismiss notification"
        @click="dismissToast"
      >
        ×
      </button>
    </div>
  </div>
</template>
