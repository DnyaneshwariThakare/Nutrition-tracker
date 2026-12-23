import { ref } from 'vue'

const toast = ref({
  visible: false,
  title: '',
  subtitle: '',
  actionLabel: '',
  actionTo: ''
})

let hideTimer = null

export function useToast() {
  function showToast({
    title,
    subtitle = '',
    actionLabel = '',
    actionTo = '',
    durationMs = 4500
  }) {
    if (hideTimer) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
    toast.value = {
      visible: true,
      title: String(title || ''),
      subtitle: String(subtitle || ''),
      actionLabel: String(actionLabel || ''),
      actionTo: String(actionTo || '')
    }
    if (durationMs > 0) {
      hideTimer = setTimeout(() => {
        toast.value.visible = false
        hideTimer = null
      }, durationMs)
    }
  }

  function dismissToast() {
    if (hideTimer) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
    toast.value.visible = false
  }

  return {
    toast,
    showToast,
    dismissToast
  }
}
