export interface ConfirmOptions {
  title?: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
}

export interface ConfirmState {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel: string
}

const state = reactive<ConfirmState>({
  open: false,
  title: 'Подтверждение',
  message: 'Вы точно хотите удалить?',
  confirmLabel: 'Удалить',
  cancelLabel: 'Отмена',
})

let resolveFn: ((value: boolean) => void) | null = null

export function useConfirm() {
  function confirm(options?: string | ConfirmOptions): Promise<boolean> {
    const opts = typeof options === 'string' ? { message: options } : options || {}
    state.title = opts.title || 'Подтверждение'
    state.message = opts.message || 'Вы точно хотите удалить?'
    state.confirmLabel = opts.confirmLabel || 'Удалить'
    state.cancelLabel = opts.cancelLabel || 'Отмена'
    state.open = true

    return new Promise<boolean>((resolve) => {
      resolveFn = resolve
    })
  }

  function settle(value: boolean) {
    state.open = false
    resolveFn?.(value)
    resolveFn = null
  }

  return {
    state,
    confirm,
    accept: () => settle(true),
    cancel: () => settle(false),
  }
}
