<script setup lang="ts">
const auth = useAuthStore()
const route = useRoute()

const links = [
  { to: '/', label: 'Дашборд', exact: true },
  { to: '/orders', label: 'Заказы' },
  { to: '/audit', label: 'Аудит' },
]

function isActive(to: string, exact = false) {
  if (exact) return route.path === to
  return route.path === to || route.path.startsWith(`${to}/`)
}

async function onLogout() {
  await auth.logout()
  await navigateTo('/login')
}

const roleLabel = computed(() => {
  const role = (auth.user?.role || '').toLowerCase()
  if (!role) return ''
  return role.charAt(0).toUpperCase() + role.slice(1)
})
</script>

<template>
  <div class="min-h-screen crm-grain flex bg-paper">
    <aside
      class="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-ink/8 bg-ink text-paper lg:flex"
    >
      <div class="px-6 pt-8 pb-10">
        <p class="text-[11px] uppercase tracking-[0.22em] text-paper/45">Mebix</p>
        <h1 class="mt-2 text-xl font-semibold tracking-tight">CRM Analytics</h1>
      </div>

      <nav class="flex flex-1 flex-col gap-1 px-3">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="rounded-xl px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer"
          :class="
            isActive(link.to, link.exact)
              ? 'bg-paper/12 text-paper'
              : 'text-paper/55 hover:bg-paper/8 hover:text-paper'
          "
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <div class="shrink-0 border-t border-paper/10 p-4">
        <div class="flex items-start gap-3">
          <span
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper/12 text-paper"
            aria-hidden="true"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              class="h-5 w-5"
            >
              <path
                d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z"
              />
            </svg>
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold tracking-wide text-paper">
              {{ roleLabel }}
            </p>
            <button
              type="button"
              class="mt-0.5 block cursor-pointer text-sm font-medium leading-tight text-copper-soft hover:text-copper hover:underline"
              @click="onLogout"
            >
              Выйти
            </button>
          </div>
        </div>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-ink/8 bg-paper/90 px-4 py-3 backdrop-blur-md lg:hidden"
      >
        <div>
          <p class="text-[10px] uppercase tracking-[0.2em] text-ink/40">Mebix CRM</p>
          <p class="text-sm font-semibold">Analytics</p>
        </div>
        <button
          type="button"
          class="rounded-lg border border-ink/10 px-3 py-1.5 text-xs font-medium cursor-pointer"
          @click="onLogout"
        >
          Выйти
        </button>
      </header>

      <nav
        class="flex gap-1 overflow-x-auto border-b border-ink/8 px-3 py-2 lg:hidden"
      >
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="shrink-0 rounded-lg px-3 py-2 text-sm font-medium cursor-pointer"
          :class="
            isActive(link.to, link.exact)
              ? 'bg-ink text-paper'
              : 'text-ink/55 hover:bg-ink/5'
          "
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <main class="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <slot />
      </main>
    </div>
  </div>
</template>
