<script setup lang="ts">
import { ORDER_STATUS_LABELS, type OrderStatus } from '~/types/crm'

const props = defineProps<{
  status: OrderStatus
}>()

const styles: Record<OrderStatus, string> = {
  NEW: 'bg-copper/12 text-copper',
  CONFIRMED: 'bg-moss/12 text-moss',
  IN_PRODUCTION: 'bg-ink/8 text-ink',
  SHIPPED: 'bg-moss/18 text-moss-soft',
  COMPLETED: 'bg-moss text-paper',
  CANCELLED: 'bg-ink/10 text-ink/50',
}
</script>

<template>
  <span
    class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide"
    :class="styles[props.status]"
  >
    {{ ORDER_STATUS_LABELS[props.status] || props.status }}
  </span>
</template>
