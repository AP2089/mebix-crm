<script setup lang="ts">
import { ORDER_STATUS_LABELS, type StatusBreakdownItem } from '~/types/crm'

const props = defineProps<{
  items: StatusBreakdownItem[]
}>()

const { moss, copper, mist, muted, baseTooltip } = useChartTheme()

const palette = [moss, copper, '#2f4a38', '#8f5a2a', '#6b7f72', mist]

const option = computed(() => ({
  tooltip: {
    ...baseTooltip,
    trigger: 'item',
  },
  legend: {
    orient: 'vertical',
    right: 0,
    top: 'middle',
    icon: 'circle',
    itemWidth: 8,
    itemHeight: 8,
    textStyle: { color: muted, fontFamily: 'Figtree, sans-serif', fontSize: 12 },
  },
  series: [
    {
      type: 'pie',
      radius: ['48%', '72%'],
      center: ['38%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderColor: '#f3f1ec', borderWidth: 3 },
      label: { show: false },
      data: props.items.map((item, i) => ({
        name: ORDER_STATUS_LABELS[item.status] || item.status,
        value: item.count,
        itemStyle: { color: palette[i % palette.length] },
      })),
    },
  ],
}))
</script>

<template>
  <ClientOnly>
    <div class="h-72 max-h-72 w-full max-w-full overflow-hidden">
      <VChart class="h-full w-full" :option="option" autoresize />
    </div>
  </ClientOnly>
</template>
