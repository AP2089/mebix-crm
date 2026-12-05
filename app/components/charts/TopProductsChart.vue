<script setup lang="ts">
const props = defineProps<{
  items: Array<{ name: string; qty: number; revenue: number }>
}>()

const { moss, muted, baseTooltip, axisLabel, mist } = useChartTheme()

const option = computed(() => {
  const rows = [...props.items].slice(0, 8).reverse()
  return {
    tooltip: {
      ...baseTooltip,
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: { left: 8, right: 24, top: 8, bottom: 8, containLabel: true },
    xAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(18,22,28,0.06)' } },
      axisLabel,
    },
    yAxis: {
      type: 'category',
      data: rows.map((r) => (r.name.length > 28 ? `${r.name.slice(0, 28)}…` : r.name)),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: mist } },
      axisLabel: { ...axisLabel, width: 120, overflow: 'truncate' },
    },
    series: [
      {
        type: 'bar',
        barMaxWidth: 16,
        itemStyle: {
          borderRadius: [0, 8, 8, 0],
          color: moss,
        },
        data: rows.map((r) => r.qty),
        name: 'Кол-во',
      },
    ],
  }
})
</script>

<template>
  <ClientOnly>
    <div v-if="!items.length" class="flex h-72 items-center justify-center text-sm text-ink/40">
      Нет данных по товарам за период
    </div>
    <div v-else class="h-72 max-h-72 w-full max-w-full overflow-hidden">
      <VChart class="h-full w-full" :option="option" autoresize />
    </div>
  </ClientOnly>
</template>
