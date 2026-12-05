export default defineNuxtPlugin(() => {
  const auth = useAuthStore()
  const { connect, disconnect, on, SOCKET_EVENTS } = useSocket()
  const { info } = useNotify()

  watch(
    () => ({
      ready: auth.ready,
      token: auth.accessToken,
      ok: auth.isAuthenticated && auth.isStaff,
    }),
    (state, prev) => {
      if (!state.ready) return
      if (!(state.ok && state.token)) {
        disconnect()
        return
      }
      if (prev?.token && prev.token !== state.token) {
        disconnect()
      }
      connect()
    },
    { immediate: true },
  )

  on(SOCKET_EVENTS.ORDER_CREATED, (payload) => {
    const order = payload as { number?: string }
    info(order.number ? `Новый заказ ${order.number}` : 'Новый заказ', 5000)
  })

  on(SOCKET_EVENTS.ORDER_UPDATED, (payload) => {
    const order = payload as { number?: string; status?: string }
    info(
      order.number
        ? `Заказ ${order.number}: статус обновлён`
        : 'Статус заказа обновлён',
      4000,
    )
  })

  on(SOCKET_EVENTS.MESSAGE_CREATED, (payload) => {
    const msg = payload as { name?: string }
    info(msg.name ? `Новое сообщение от ${msg.name}` : 'Новое сообщение', 5000)
  })
})
