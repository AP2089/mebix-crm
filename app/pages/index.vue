<script setup lang="ts">
import type { DashboardData, Order, Paginated } from '~/types/crm'

definePageMeta({
  middleware: ['auth'],
})

type PeriodKey = 'today' | '7d' | '30d' | 'custom'

const { apiClient } = useApi()

const period = ref<PeriodKey>('30d')
const customDays = ref(60)
const loading = ref(true)
const error = ref('')
const dashboard = ref<DashboardData | null>(null)
const topProducts = ref<Array<{ name: string; qty: number; revenue: number }>>([])

const daysParam = computed(() => {
  if (period.value === 'today') return 7
  if (period.value === '7d') return 7
  if (period.value === 'custom') return Math.min(365, Math.max(7, customDays.value || 30))
  return 30
})

const periodHint = computed(() => {
  if (period.value === 'today') return 'KPI за сегодня · график 7 дней'
  if (period.value === '7d') return 'Последние 7 дней'
  if (period.value === 'custom') return `Последние ${daysParam.value} дней`
  return 'Последние 30 дней'
})

const displayKpi = computed(() => {
  const data = dashboard.value
  if (!data) {
    return { revenue: 0, orders: 0, avg: 0, leads: 0 }
  }

  if (period.value === 'today') {
    const todayKey = new Date().toISOString().slice(0, 10)
    const point = data.series.find((s) => s.date === todayKey) || { revenue: 0, orders: 0 }
    return {
      revenue: point.revenue,
      orders: point.orders,
      avg: point.orders > 0 ? Math.round(point.revenue / point.orders) : 0,
      leads: data.kpi.unreadMessages,
    }
  }

  return {
    revenue: data.kpi.revenue,
    orders: data.kpi.ordersCount,
    avg: data.kpi.avgOrderValue,
    leads: data.kpi.unreadMessages,
  }
})

async function loadDashboard() {
  loading.value = true
  error.value = ''
  try {
    const [dash, orders] = await Promise.all([
      apiClient<DashboardData>('/crm/dashboard', { query: { days: daysParam.value } }),
      apiClient<Paginated<Order>>('/crm/orders', { query: { limit: 100, page: 1 } }),
    ])
    dashboard.value = dash

    const map = new Map<string, { name: string; qty: number; revenue: number }>()
    const since = Date.now() - daysParam.value * 86_400_000
    for (const order of orders.items) {
      if (order.status === 'CANCELLED') continue
      if (new Date(order.createdAt).getTime() < since) continue
      for (const item of order.items || []) {
        const key = item.title
        const prev = map.get(key) || { name: item.title, qty: 0, revenue: 0 }
        prev.qty += item.quantity
        prev.revenue += item.quantity * item.unitPrice
        map.set(key, prev)
      }
    }
    topProducts.value = [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 8)
  } catch (err: unknown) {
    error.value =
      (err as { data?: { message?: string } })?.data?.message || 'Не удалось загрузить дашборд'
  } finally {
    loading.value = false
  }
}

watch([period, customDays], () => {
  loadDashboard()
})

onMounted(loadDashboard)

const { on, SOCKET_EVENTS } = useSocket()
on(SOCKET_EVENTS.ORDER_CREATED, () => {
  void loadDashboard()
})
on(SOCKET_EVENTS.ORDER_UPDATED, () => {
  void loadDashboard()
})
on(SOCKET_EVENTS.MESSAGE_CREATED, () => {
  void loadDashboard()
})
on(SOCKET_EVENTS.MESSAGE_UPDATED, () => {
  void loadDashboard()
})
on(SOCKET_EVENTS.MESSAGE_DELETED, () => {
  void loadDashboard()
})
</script>

<template>
  <div class="w-full animate-fade-up">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[11px] font-medium uppercase tracking-[0.2em] text-ink/40">Дашборд</p>
        <h2 class="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Продажи Mebix
        </h2>
        <p class="mt-1 text-sm text-ink/45">{{ periodHint }}</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="item in [
            { key: 'today', label: 'Сегодня' },
            { key: '7d', label: '7 дней' },
            { key: '30d', label: '30 дней' },
            { key: 'custom', label: 'Свой' },
          ] as const"
          :key="item.key"
          type="button"
          class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer"
          :class="
            period === item.key
              ? 'bg-ink text-paper'
              : 'bg-white/70 text-ink/60 hover:bg-white border border-ink/8'
          "
          @click="period = item.key"
        >
          {{ item.label }}
        </button>

        <input
          v-if="period === 'custom'"
          v-model.number="customDays"
          type="number"
          min="7"
          max="365"
          class="w-20 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-xs outline-none focus:border-moss"
          title="Дней"
        >
      </div>
    </div>

    <p v-if="error" class="mt-6 rounded-2xl border border-copper/30 bg-copper/10 px-4 py-3 text-sm text-copper">
      {{ error }}
    </p>

    <div class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Выручка"
        :value="loading ? '…' : formatPrice(displayKpi.revenue)"
        hint="Без отменённых"
      />
      <KpiCard
        label="Заказы"
        :value="loading ? '…' : String(displayKpi.orders)"
      />
      <KpiCard
        label="Средний чек"
        :value="loading ? '…' : formatPrice(displayKpi.avg)"
      />
      <KpiCard
        label="Лиды"
        :value="loading ? '…' : String(displayKpi.leads)"
        hint="Непрочитанные обращения"
      />
    </div>

    <div class="mt-6 grid gap-4 xl:grid-cols-5">
      <section class="rounded-3xl border border-ink/8 bg-white/70 p-5 xl:col-span-3">
        <div class="mb-4 flex items-baseline justify-between gap-3">
          <h3 class="text-sm font-semibold text-ink">Продажи по дням</h3>
          <span class="text-xs text-ink/35">выручка · заказы</span>
        </div>
        <div v-if="loading" class="flex h-72 items-center justify-center text-sm text-ink/35">
          Загрузка…
        </div>
        <ChartsSalesTrendChart v-else-if="dashboard" :series="dashboard.series" />
      </section>

      <section class="rounded-3xl border border-ink/8 bg-white/70 p-5 xl:col-span-2">
        <div class="mb-4 flex items-baseline justify-between gap-3">
          <h3 class="text-sm font-semibold text-ink">Статусы заказов</h3>
          <span class="text-xs text-ink/35">все время</span>
        </div>
        <div v-if="loading" class="flex h-72 items-center justify-center text-sm text-ink/35">
          Загрузка…
        </div>
        <ChartsStatusPieChart
          v-else-if="dashboard"
          :items="dashboard.statusBreakdown"
        />
      </section>
    </div>

    <section class="mt-4 rounded-3xl border border-ink/8 bg-white/70 p-5">
      <div class="mb-4 flex items-baseline justify-between gap-3">
        <h3 class="text-sm font-semibold text-ink">Топ товаров</h3>
        <span class="text-xs text-ink/35">по количеству в заказах</span>
      </div>
      <div v-if="loading" class="flex h-72 items-center justify-center text-sm text-ink/35">
        Загрузка…
      </div>
      <ChartsTopProductsChart v-else :items="topProducts" />
    </section>
  </div>
</template>
