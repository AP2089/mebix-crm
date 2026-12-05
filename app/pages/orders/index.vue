<script setup lang="ts">
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
  type Paginated,
} from '~/types/crm'

definePageMeta({
  middleware: ['auth'],
})

const { apiClient, baseURL } = useApi()
const auth = useAuthStore()
const { success, error: notifyError } = useNotify()

const q = ref('')
const status = ref<OrderStatus | ''>('')
const page = ref(1)
const loading = ref(true)
const exporting = ref(false)
const error = ref('')
const data = ref<Paginated<Order> | null>(null)

const query = computed(() => ({
  page: page.value,
  limit: 20,
  q: q.value.trim() || undefined,
  status: status.value || undefined,
}))

async function loadOrders() {
  loading.value = true
  error.value = ''
  try {
    data.value = await apiClient<Paginated<Order>>('/crm/orders', { query: query.value })
  } catch (err: unknown) {
    error.value =
      (err as { data?: { message?: string } })?.data?.message || 'Не удалось загрузить заказы'
  } finally {
    loading.value = false
  }
}

let searchTimer: ReturnType<typeof setTimeout> | undefined
watch([q, status], () => {
  page.value = 1
  clearTimeout(searchTimer)
  searchTimer = setTimeout(loadOrders, 280)
})

watch(page, loadOrders)

const { on, SOCKET_EVENTS } = useSocket()
on(SOCKET_EVENTS.ORDER_CREATED, () => {
  void loadOrders()
})
on(SOCKET_EVENTS.ORDER_UPDATED, () => {
  void loadOrders()
})

async function exportCsv() {
  exporting.value = true
  try {
    const params = new URLSearchParams()
    if (status.value) params.set('status', status.value)
    const url = `${baseURL}/crm/orders/export/csv${params.toString() ? `?${params}` : ''}`

    const blob = await $fetch<Blob>(url, {
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        Accept: 'text/csv',
      },
      responseType: 'blob',
    })

    const href = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = href
    a.download = 'orders.csv'
    a.click()
    URL.revokeObjectURL(href)
    success('CSV экспортирован')
  } catch {
    error.value = 'Экспорт CSV недоступен'
    notifyError('Экспорт CSV недоступен')
  } finally {
    exporting.value = false
  }
}

onMounted(loadOrders)
</script>

<template>
  <div class="w-full animate-fade-up">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[11px] font-medium uppercase tracking-[0.2em] text-ink/40">Заказы</p>
        <h2 class="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Заказы
        </h2>
        <p class="mt-1 text-sm text-ink/45">
          {{ data ? `${data.total} всего` : 'Фильтры и детализация' }}
        </p>
      </div>

      <button
        type="button"
        class="rounded-xl border border-ink/10 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-copper/40 hover:text-copper disabled:opacity-50 cursor-pointer"
        :disabled="exporting"
        @click="exportCsv"
      >
        {{ exporting ? 'Экспорт…' : 'Экспорт CSV' }}
      </button>
    </div>

    <div class="mt-6 flex flex-col gap-3 sm:flex-row">
      <input
        v-model="q"
        type="search"
        placeholder="Номер, имя, email, телефон…"
        class="w-full rounded-xl border border-ink/10 bg-white/80 px-4 py-2.5 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-moss/15 sm:max-w-sm"
      >
      <select
        v-model="status"
        class="rounded-xl border border-ink/10 bg-white/80 px-4 py-2.5 text-sm outline-none focus:border-moss cursor-pointer"
      >
        <option value="">Все статусы</option>
        <option v-for="s in ORDER_STATUSES" :key="s" :value="s">
          {{ ORDER_STATUS_LABELS[s] }}
        </option>
      </select>
    </div>

    <p v-if="error" class="mt-4 rounded-2xl border border-copper/30 bg-copper/10 px-4 py-3 text-sm text-copper">
      {{ error }}
    </p>

    <div class="mt-6 overflow-hidden rounded-3xl border border-ink/8 bg-white/70">
      <div class="overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="border-b border-ink/8 text-[11px] uppercase tracking-[0.14em] text-ink/40">
            <tr>
              <th class="px-5 py-3.5 font-medium">Номер</th>
              <th class="px-5 py-3.5 font-medium">Клиент</th>
              <th class="px-5 py-3.5 font-medium">Статус</th>
              <th class="px-5 py-3.5 font-medium">Сумма</th>
              <th class="px-5 py-3.5 font-medium">Дата</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="5" class="px-5 py-16 text-center text-ink/35">Загрузка…</td>
            </tr>
            <tr v-else-if="!data?.items.length">
              <td colspan="5" class="px-5 py-16 text-center text-ink/35">Заказов нет</td>
            </tr>
            <tr
              v-for="order in data?.items || []"
              :key="order.id"
              class="border-t border-ink/6 transition hover:bg-paper/80 cursor-pointer"
              @click="navigateTo(`/orders/${order.id}`)"
            >
              <td class="px-5 py-4 font-semibold text-ink">{{ order.number }}</td>
              <td class="px-5 py-4">
                <p class="font-medium">{{ order.customerName }}</p>
                <p class="text-xs text-ink/40">{{ order.customerEmail }}</p>
              </td>
              <td class="px-5 py-4">
                <StatusBadge :status="order.status" />
              </td>
              <td class="px-5 py-4 font-medium">{{ formatPrice(order.total) }}</td>
              <td class="px-5 py-4 text-ink/55">{{ formatDate(order.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="data && data.totalPages > 1"
        class="flex items-center justify-between border-t border-ink/8 px-5 py-3"
      >
        <p class="text-xs text-ink/40">
          Стр. {{ data.page }} из {{ data.totalPages }}
        </p>
        <div class="flex gap-2">
          <button
            type="button"
            class="rounded-lg border border-ink/10 px-3 py-1.5 text-xs font-medium disabled:opacity-40 cursor-pointer"
            :disabled="page <= 1"
            @click="page -= 1"
          >
            Назад
          </button>
          <button
            type="button"
            class="rounded-lg border border-ink/10 px-3 py-1.5 text-xs font-medium disabled:opacity-40 cursor-pointer"
            :disabled="page >= data.totalPages"
            @click="page += 1"
          >
            Далее
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
