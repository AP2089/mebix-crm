<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { loginFormSchema } from '~/schemas/loginForm'

definePageMeta({
  layout: 'auth',
  middleware: ['auth'],
})

const auth = useAuthStore()
const route = useRoute()

const formError = ref('')

const { handleSubmit, defineField, errors } = useForm({
  validationSchema: toTypedSchema(loginFormSchema),
  initialValues: {
    login: '',
    password: '',
  },
  validateOnMount: false,
})

const [login, loginAttrs] = defineField('login', {
  validateOnBlur: true,
  validateOnModelUpdate: false,
})
const [password, passwordAttrs] = defineField('password', {
  validateOnBlur: true,
  validateOnModelUpdate: false,
})

const onSubmit = handleSubmit(async (values) => {
  formError.value = ''
  try {
    await auth.login(values.login.trim(), values.password)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await navigateTo(redirect)
  } catch (err: unknown) {
    const msg =
      (err as { data?: { message?: string }; statusMessage?: string })?.data?.message
      || (err as { statusMessage?: string })?.statusMessage
      || 'Не удалось войти'
    formError.value = msg
  }
})
</script>

<template>
  <div class="w-full max-w-md animate-fade-up">
    <div class="mb-10 text-center">
      <p class="text-[11px] uppercase tracking-[0.24em] text-ink/40">Mebix</p>
      <h1 class="mt-3 text-3xl font-semibold tracking-tight text-ink">CRM Analytics</h1>
      <p class="mt-2 text-sm text-ink/50">Вход для staff — аналитика продаж</p>
    </div>

    <form
      class="rounded-3xl border border-ink/8 bg-white/70 p-8 shadow-[0_20px_60px_rgba(18,22,28,0.06)] backdrop-blur"
      novalidate
      @submit.prevent="onSubmit"
    >
      <p
        class="mb-5 rounded-xl border border-moss/25 bg-moss/10 px-3 py-2.5 text-center text-sm text-ink"
      >
        Используйте для входа логин
        <span class="font-semibold">guest</span>,
        пароль
        <span class="font-semibold">guest</span>
      </p>

      <FormErrors class="mb-5" :message="formError" />

      <label class="block">
        <span class="text-xs font-medium uppercase tracking-wider text-ink/45">
          Логин <span class="text-red-500">*</span>
        </span>
        <input
          v-model="login"
          v-bind="loginAttrs"
          type="text"
          autocomplete="username"
          class="mt-2 w-full rounded-xl border bg-paper px-4 py-3 text-sm outline-none transition focus:ring-2"
          :class="
            errors.login
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
              : 'border-ink/10 focus:border-moss focus:ring-moss/20'
          "
        >
        <p v-if="errors.login" class="mt-1 text-xs text-copper">{{ errors.login }}</p>
      </label>

      <label class="mt-5 block">
        <span class="text-xs font-medium uppercase tracking-wider text-ink/45">
          Пароль <span class="text-red-500">*</span>
        </span>
        <input
          v-model="password"
          v-bind="passwordAttrs"
          type="password"
          autocomplete="current-password"
          class="mt-2 w-full rounded-xl border bg-paper px-4 py-3 text-sm outline-none transition focus:ring-2"
          :class="
            errors.password
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
              : 'border-ink/10 focus:border-moss focus:ring-moss/20'
          "
        >
        <p v-if="errors.password" class="mt-1 text-xs text-copper">{{ errors.password }}</p>
      </label>

      <button
        type="submit"
        class="mt-7 w-full rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-paper transition hover:bg-ink-soft disabled:opacity-60 cursor-pointer"
        :disabled="auth.loading"
      >
        {{ auth.loading ? 'Входим…' : 'Войти' }}
      </button>
    </form>
  </div>
</template>
