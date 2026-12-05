export type OrderStatus =
  | 'NEW'
  | 'CONFIRMED'
  | 'IN_PRODUCTION'
  | 'SHIPPED'
  | 'COMPLETED'
  | 'CANCELLED'

export type StaffRole = 'GUEST' | 'EDITOR' | 'ADMIN' | 'CUSTOMER' | string

export interface AuthUser {
  id: string
  email: string
  name: string | null
  role: StaffRole
  createdAt?: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  user: AuthUser
}

export interface DashboardKpi {
  ordersCount: number
  revenue: number
  avgOrderValue: number
  unreadMessages: number
  publishedProducts: number
}

export interface DashboardSeriesPoint {
  date: string
  orders: number
  revenue: number
}

export interface StatusBreakdownItem {
  status: OrderStatus
  count: number
}

export interface DashboardData {
  kpi: DashboardKpi
  statusBreakdown: StatusBreakdownItem[]
  series: DashboardSeriesPoint[]
}

export interface OrderItem {
  id: string
  productId?: string | null
  title: string
  quantity: number
  unitPrice: number
  isCustom?: boolean
  summary?: string | null
}

export interface Order {
  id: string
  number: string
  status: OrderStatus
  customerName: string
  customerEmail: string
  customerPhone: string
  shippingAddress?: string | null
  comment?: string | null
  subtotal: number
  total: number
  items: OrderItem[]
  createdAt: string
  updatedAt?: string
}

export interface Paginated<T> {
  items: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface AuditUser {
  id: string
  email: string
  name: string | null
}

export interface AuditLog {
  id: string
  userId?: string | null
  user?: AuditUser | null
  action: string
  entity: string
  entityId?: string | null
  meta?: Record<string, unknown> | null
  createdAt: string
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: 'Новый',
  CONFIRMED: 'Подтверждён',
  IN_PRODUCTION: 'В производстве',
  SHIPPED: 'Отправлен',
  COMPLETED: 'Завершён',
  CANCELLED: 'Отменён',
}

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]
