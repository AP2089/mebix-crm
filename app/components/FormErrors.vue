<script setup lang="ts">
const props = defineProps<{
  errors?: Record<string, string | undefined> | string[] | string | null
  message?: string | null
}>()

const messages = computed(() => {
  const list: string[] = []
  if (props.message?.trim()) list.push(props.message.trim())

  const errs = props.errors
  if (!errs) return list
  if (typeof errs === 'string') {
    if (errs.trim()) list.push(errs.trim())
    return list
  }
  if (Array.isArray(errs)) {
    for (const item of errs) {
      if (item?.trim()) list.push(item.trim())
    }
    return list
  }
  for (const value of Object.values(errs)) {
    if (value?.trim()) list.push(value.trim())
  }
  return [...new Set(list)]
})
</script>

<template>
  <div
    v-if="messages.length"
    class="rounded-xl border border-copper/30 bg-copper/10 px-3 py-2.5 text-sm text-copper"
    role="alert"
  >
    <ul v-if="messages.length > 1" class="list-disc space-y-1 pl-4">
      <li v-for="(msg, i) in messages" :key="i">{{ msg }}</li>
    </ul>
    <p v-else>{{ messages[0] }}</p>
  </div>
</template>
