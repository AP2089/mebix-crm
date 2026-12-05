<script setup lang="ts">
import type { DashboardSeriesPoint } from '~/types/crm'

const props = defineProps<{
  series: DashboardSeriesPoint[]
}>()

const { moss, copper, mist, muted, baseTooltip, axisLabel } = useChartTheme()

const option = computed(() => ({
  color: [copper, moss],
  tooltip: {
    ...baseTooltip,
    trigger: 'axis',
  },
  legend: {
    top: 0,
    right: 0,
    icon: 'circle',
    itemWidth: 8,
    itemHeight: 8,
    textStyle: { color: muted, fontFamily: 'Figtree, sans-serif', fontSize: 12 },
  },
  grid: { left: 8, right: 8, top: 40, bottom: 8, containLabel: true },
  xAxis: {
    type: 'category',
    data: props.series.map((p) => formatShortDate(p.date)),
    axisLine: { lineStyle: { color: mist } },
    axisTick: { show: false },
    axisLabel,
  },
  yAxis: [
    {
      type: 'value',
      name: '₽',
      splitLine: { lineStyle: { color: 'rgba(18,22,28,0.06)' } },
      axisLabel,
    },
    {
      type: 'value',
      name: 'зак.',
      splitLine: { show: false },
      axisLabel,
    },
  ],
  series: [
    {
      name: 'Выручка',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2.5 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(184,115,51,0.28)' },
            { offset: 1, color: 'rgba(184,115,51,0)' },
          ],
        },
      },
      data: props.series.map((p) => p.revenue),
    },
    {
      name: 'Заказы',
      type: 'bar',
      yAxisIndex: 1,
      barMaxWidth: 18,
      itemStyle: { borderRadius: [6, 6, 0, 0], color: moss },
      data: props.series.map((p) => p.orders),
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
