<script setup lang="ts">
import type { AuditLog, Paginated } from '~/types/crm'

definePageMeta({
  middleware: ['auth'],
})

const { apiClient } = useApi()

const entity = ref('')
const page = ref(1)
const loading = ref(true)
const error = ref('')
const data = ref<Paginated<AuditLog> | null>(null)

async function loadAudit() {
  loading.value = true
  error.value = ''
  try {
    data.value = await apiClient<Paginated<AuditLog>>('/crm/audit', {
      query: {
        page: page.value,
        limit: 50,
        entity: entity.value.trim() || undefined,
      },
    })
  } catch (err: unknown) {
    error.value =
      (err as { data?: { message?: string } })?.data?.message || 'Не удалось загрузить аудит'
  } finally {
    loading.value = false
  }
}

watch(entity, () => {
  page.value = 1
  loadAudit()
})

watch(page, loadAudit)

onMounted(loadAudit)
</script>

<template>
  <div class="w-full animate-fade-up">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[11px] font-medium uppercase tracking-[0.2em] text-ink/40">Аудит</p>
        <h2 class="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Аудит действий
        </h2>
        <p class="mt-1 text-sm text-ink/45">Действия staff в системе</p>
      </div>

      <input
        v-model="entity"
        type="search"
        placeholder="Фильтр по entity…"
        class="w-full rounded-xl border border-ink/10 bg-white/80 px-4 py-2.5 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-moss/15 sm:max-w-xs"
      >
    </div>

    <p v-if="error" class="mt-4 rounded-2xl border border-copper/30 bg-copper/10 px-4 py-3 text-sm text-copper">
      {{ error }}
    </p>

    <div class="mt-6 overflow-hidden rounded-3xl border border-ink/8 bg-white/70">
      <div class="overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="border-b border-ink/8 text-[11px] uppercase tracking-[0.14em] text-ink/40">
            <tr>
              <th class="px-5 py-3.5 font-medium">Когда</th>
              <th class="px-5 py-3.5 font-medium">Кто</th>
              <th class="px-5 py-3.5 font-medium">Действие</th>
              <th class="px-5 py-3.5 font-medium">Сущность</th>
              <th class="px-5 py-3.5 font-medium">Meta</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="5" class="px-5 py-16 text-center text-ink/35">Загрузка…</td>
            </tr>
            <tr v-else-if="!data?.items.length">
              <td colspan="5" class="px-5 py-16 text-center text-ink/35">Записей нет</td>
            </tr>
            <tr
              v-for="row in data?.items || []"
              :key="row.id"
              class="border-t border-ink/6"
            >
              <td class="px-5 py-4 whitespace-nowrap text-ink/55">
                {{ formatDate(row.createdAt) }}
              </td>
              <td class="px-5 py-4">
                <p class="font-medium">{{ row.user?.name || row.user?.email || '—' }}</p>
                <p v-if="row.user?.email && row.user?.name" class="text-xs text-ink/40">
                  {{ row.user.email }}
                </p>
              </td>
              <td class="px-5 py-4">
                <span class="rounded-lg bg-ink/5 px-2 py-1 text-xs font-semibold">
                  {{ row.action }}
                </span>
              </td>
              <td class="px-5 py-4">
                <p class="font-medium">{{ row.entity }}</p>
                <p v-if="row.entityId" class="max-w-[160px] truncate text-xs text-ink/40">
                  {{ row.entityId }}
                </p>
              </td>
              <td class="px-5 py-4">
                <code
                  v-if="row.meta"
                  class="block max-w-xs truncate rounded-lg bg-paper px-2 py-1 text-[11px] text-ink/60"
                >
                  {{ JSON.stringify(row.meta) }}
                </code>
                <span v-else class="text-ink/30">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="data && data.totalPages > 1"
        class="flex items-center justify-between border-t border-ink/8 px-5 py-3"
      >
        <p class="text-xs text-ink/40">
          Стр. {{ data.page }} из {{ data.totalPages }} · {{ data.total }} записей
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
