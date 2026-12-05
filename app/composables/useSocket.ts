import { io, type Socket } from 'socket.io-client'

export const SOCKET_EVENTS = {
  ORDER_CREATED: 'order:created',
  ORDER_UPDATED: 'order:updated',
  MESSAGE_CREATED: 'message:created',
  MESSAGE_UPDATED: 'message:updated',
  MESSAGE_DELETED: 'message:deleted',
} as const

export type SocketEvent = (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS]

type Handler = (payload: unknown) => void

const listeners = new Map<string, Set<Handler>>()
let socket: Socket | null = null

function socketOrigin(baseURL: string) {
  return baseURL.replace(/\/api\/?$/, '')
}

function dispatch(event: string, payload: unknown) {
  const set = listeners.get(event)
  if (!set?.size) return
  for (const handler of set) handler(payload)
}

export function useSocket() {
  const config = useRuntimeConfig()
  const auth = useAuthStore()

  function connect() {
    if (!import.meta.client) return
    const token = auth.accessToken
    if (!token) return

    if (socket) {
      socket.auth = { token }
      if (!socket.connected) socket.connect()
      return
    }

    socket = io(socketOrigin(config.public.baseURL as string), {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 8000,
    })

    for (const event of Object.values(SOCKET_EVENTS)) {
      socket.on(event, (payload: unknown) => dispatch(event, payload))
    }

    socket.on('connect_error', (err) => {
      console.warn('[socket]', err.message)
    })
  }

  function disconnect() {
    if (!socket) return
    socket.removeAllListeners()
    socket.disconnect()
    socket = null
  }

  function on(event: SocketEvent, handler: Handler) {
    if (!listeners.has(event)) listeners.set(event, new Set())
    listeners.get(event)!.add(handler)

    if (getCurrentInstance()) {
      onBeforeUnmount(() => {
        listeners.get(event)?.delete(handler)
      })
    }

    return () => {
      listeners.get(event)?.delete(handler)
    }
  }

  return {
    connect,
    disconnect,
    on,
    SOCKET_EVENTS,
  }
}
