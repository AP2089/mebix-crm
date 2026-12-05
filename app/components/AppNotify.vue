<script setup lang="ts">
const { items, dismiss } = useNotify()
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed top-4 right-4 z-[100] flex w-full max-w-sm flex-col items-end gap-2 sm:right-6 sm:top-6"
    >
      <TransitionGroup name="notify">
        <div
          v-for="item in items"
          :key="item.id"
          class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg"
          :class="{
            'border-moss/30 bg-moss text-white': item.tone === 'success',
            'border-copper/30 bg-copper text-white': item.tone === 'error',
            'border-ink/10 bg-white text-ink': item.tone === 'info',
          }"
          role="status"
        >
          <p class="flex-1 leading-snug">{{ item.message }}</p>
          <button
            type="button"
            class="shrink-0 cursor-pointer opacity-80 hover:opacity-100"
            aria-label="Закрыть"
            @click="dismiss(item.id)"
          >
            ×
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.notify-enter-active,
.notify-leave-active {
  transition:
    opacity 0.28s ease,
    transform 0.28s ease;
}

.notify-enter-from,
.notify-leave-to {
  opacity: 0;
  transform: translateY(-0.5rem);
}

.notify-leave-active {
  position: absolute;
  right: 0;
  width: 100%;
  max-width: 24rem;
}
</style>
