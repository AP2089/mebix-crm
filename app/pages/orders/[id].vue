<script setup lang="ts">
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from '~/types/crm'

definePageMeta({
  middleware: ['auth'],
})

const route = useRoute()
const { apiClient } = useApi()
const { success, error: notifyError } = useNotify()
const { confirm } = useConfirm()
const { ensureWrite } = useWriteGuard()

const loading = ref(true)
const saving = ref(false)
const error = ref('')
const order = ref<Order | null>(null)
const statusDraft = ref<OrderStatus>('NEW')

async function loadOrder() {
  loading.value = true
  error.value = ''
  try {
    order.value = await apiClient<Order>(`/crm/orders/${route.params.id}`)
    statusDraft.value = order.value.status
  } catch (err: unknown) {
    error.value =
      (err as { data?: { message?: string } })?.data?.message || 'Заказ не найден'
  } finally {
    loading.value = false
  }
}

async function saveStatus() {
  if (!ensureWrite()) return
  if (!order.value || statusDraft.value === order.value.status) return
  if (statusDraft.value === 'CANCELLED') {
    const ok = await confirm({
      message: 'Вы точно хотите удалить?',
      confirmLabel: 'Отменить заказ',
    })
    if (!ok) return
  }
  saving.value = true
  try {
    order.value = await apiClient<Order>(`/crm/orders/${order.value.id}/status`, {
      method: 'PATCH',
      body: { status: statusDraft.value },
    })
    statusDraft.value = order.value.status
    success('Статус заказа сохранён')
  } catch (err: unknown) {
    const message =
      (err as { data?: { message?: string } })?.data?.message || 'Не удалось сохранить статус'
    error.value = message
    notifyError(message)
  } finally {
    saving.value = false
  }
}

onMounted(loadOrder)

const { on, SOCKET_EVENTS } = useSocket()
on(SOCKET_EVENTS.ORDER_UPDATED, (payload) => {
  const updated = payload as { id?: string }
  if (updated.id && updated.id === String(route.params.id)) {
    void loadOrder()
  }
})
</script>

<template>
  <div class="w-full animate-fade-up">
    <NuxtLink
      to="/orders"
      class="inline-flex items-center gap-1 rounded-xl border border-ink/10 bg-white/80 px-3 py-2 text-sm font-medium text-ink/70 transition hover:border-moss/40 hover:text-moss cursor-pointer"
    >
      ← Назад к заказам
    </NuxtLink>

    <div v-if="loading" class="mt-10 text-sm text-ink/40">Загрузка…</div>

    <div
      v-else-if="error && !order"
      class="mt-6 rounded-2xl border border-copper/30 bg-copper/10 px-4 py-3 text-sm text-copper"
    >
      {{ error }}
    </div>

    <template v-else-if="order">
      <div class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p class="text-[11px] font-medium uppercase tracking-[0.2em] text-ink/40">Заказ</p>
          <h2 class="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {{ order.number }}
          </h2>
          <p class="mt-1 text-sm text-ink/45">{{ formatDate(order.createdAt) }}</p>
        </div>
        <StatusBadge :status="order.status" />
      </div>

      <section class="mt-6 rounded-3xl border border-ink/8 bg-white/70 p-5">
        <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-ink/40">Статус</h3>
        <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            v-model="statusDraft"
            class="w-full rounded-xl border border-ink/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-moss cursor-pointer sm:max-w-xs"
          >
            <option v-for="s in ORDER_STATUSES" :key="s" :value="s">
              {{ ORDER_STATUS_LABELS[s] }}
            </option>
          </select>
          <button
            type="button"
            class="rounded-xl bg-moss px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-moss-soft disabled:opacity-50 cursor-pointer"
            :disabled="saving || statusDraft === order.status"
            @click="saveStatus"
          >
            {{ saving ? 'Сохранение…' : 'Сохранить' }}
          </button>
        </div>
      </section>

      <div class="mt-4 grid gap-4 sm:grid-cols-2">
        <section class="rounded-3xl border border-ink/8 bg-white/70 p-5">
          <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-ink/40">Клиент</h3>
          <dl class="mt-4 space-y-3 text-sm">
            <div>
              <dt class="text-ink/40">Имя</dt>
              <dd class="mt-0.5 font-medium">{{ order.customerName }}</dd>
            </div>
            <div>
              <dt class="text-ink/40">Email</dt>
              <dd class="mt-0.5 font-medium">{{ order.customerEmail }}</dd>
            </div>
            <div>
              <dt class="text-ink/40">Телефон</dt>
              <dd class="mt-0.5 font-medium">{{ order.customerPhone }}</dd>
            </div>
            <div v-if="order.shippingAddress">
              <dt class="text-ink/40">Адрес</dt>
              <dd class="mt-0.5 font-medium">{{ order.shippingAddress }}</dd>
            </div>
            <div v-if="order.comment">
              <dt class="text-ink/40">Комментарий</dt>
              <dd class="mt-0.5 font-medium">{{ order.comment }}</dd>
            </div>
          </dl>
        </section>

        <section class="rounded-3xl border border-ink/8 bg-white/70 p-5">
          <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-ink/40">Итого</h3>
          <dl class="mt-4 space-y-3 text-sm">
            <div class="flex justify-between">
              <dt class="text-ink/40">Подытог</dt>
              <dd class="font-medium">{{ formatPrice(order.subtotal) }}</dd>
            </div>
            <div class="flex justify-between border-t border-ink/8 pt-3 text-base">
              <dt class="font-semibold">Всего</dt>
              <dd class="font-semibold text-copper">{{ formatPrice(order.total) }}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section class="mt-4 overflow-hidden rounded-3xl border border-ink/8 bg-white/70">
        <div class="border-b border-ink/8 px-5 py-4">
          <h3 class="text-sm font-semibold">Позиции</h3>
        </div>
        <table class="min-w-full text-left text-sm">
          <thead class="text-[11px] uppercase tracking-[0.14em] text-ink/40">
            <tr>
              <th class="px-5 py-3 font-medium">Товар</th>
              <th class="px-5 py-3 font-medium">Кол-во</th>
              <th class="px-5 py-3 font-medium">Цена</th>
              <th class="px-5 py-3 font-medium">Сумма</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in order.items"
              :key="item.id"
              class="border-t border-ink/6"
            >
              <td class="px-5 py-3.5">
                <p class="font-medium">{{ item.title }}</p>
                <p v-if="item.summary" class="text-xs text-ink/40">{{ item.summary }}</p>
                <p v-if="item.isCustom" class="text-xs text-copper">Кастом</p>
              </td>
              <td class="px-5 py-3.5">{{ item.quantity }}</td>
              <td class="px-5 py-3.5">{{ formatPrice(item.unitPrice) }}</td>
              <td class="px-5 py-3.5 font-medium">
                {{ formatPrice(item.quantity * item.unitPrice) }}
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
  </div>
</template>
