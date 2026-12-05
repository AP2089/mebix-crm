import { z } from 'zod'

export const loginFormSchema = z.object({
  login: z
    .string({ required_error: 'Укажите логин' })
    .trim()
    .min(2, 'Логин слишком короткий')
    .max(128, 'Логин слишком длинный'),
  password: z
    .string({ required_error: 'Укажите пароль' })
    .min(4, 'Пароль — минимум 4 символа')
    .max(128, 'Пароль слишком длинный'),
})

export type LoginFormValues = z.infer<typeof loginFormSchema>
