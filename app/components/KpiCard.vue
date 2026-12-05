<script setup lang="ts">
defineProps<{
  label: string
  value: string
  hint?: string
}>()
</script>

<template>
  <div class="rounded-2xl border border-ink/8 bg-white/70 p-5 backdrop-blur">
    <p class="text-[11px] font-medium uppercase tracking-[0.16em] text-ink/40">
      {{ label }}
    </p>
    <p class="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
      {{ value }}
    </p>
    <p v-if="hint" class="mt-2 text-xs text-ink/40">
      {{ hint }}
    </p>
  </div>
</template>
