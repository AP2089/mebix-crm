export type NotifyTone = 'success' | 'error' | 'info'

export interface NotifyItem {
  id: number
  message: string
  tone: NotifyTone
}

const items = ref<NotifyItem[]>([])
let seq = 0

export function useNotify() {
  function notify(message: string, tone: NotifyTone = 'success', duration = 3000) {
    const id = ++seq
    items.value = [...items.value, { id, message, tone }]
    if (import.meta.client && duration > 0) {
      window.setTimeout(() => dismiss(id), duration)
    }
  }

  function dismiss(id: number) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  return {
    items,
    notify,
    dismiss,
    success: (message: string, duration?: number) => notify(message, 'success', duration),
    error: (message: string, duration?: number) => notify(message, 'error', duration),
    info: (message: string, duration?: number) => notify(message, 'info', duration),
  }
}
