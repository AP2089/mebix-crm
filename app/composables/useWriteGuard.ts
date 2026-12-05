const DENIED = 'У вас недостаточно прав для редактирования'

export function useWriteGuard() {
  const auth = useAuthStore()
  const { error } = useNotify()

  function ensureWrite(): boolean {
    if (auth.canWrite) return true
    error(DENIED)
    return false
  }

  return { ensureWrite, canWrite: computed(() => auth.canWrite) }
}
