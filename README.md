# Mebix CRM

Аналитика продаж, заказы и аудит staff-действий.

## Стек

- Nuxt 4 (SPA, `ssr: false`)
- Vue 3 Composition API
- Pinia
- Tailwind CSS 4
- Apache ECharts (`echarts` + `vue-echarts`)

## Порт

`3002`

## Переменные окружения

Файл `.env`:

| Переменная             | Описание                                      |
| ---------------------- | --------------------------------------------- |
| `HOST`                 | Хост сервера (`0.0.0.0` в Docker)             |
| `PORT`                 | Порт приложения                               |
| `NUXT_PUBLIC_API_BASE` | Базовый URL API (`http://localhost:4000/api`) |

## Разделы

- Dashboard — KPI, графики, фильтр периода
- Orders — таблица заказов, детализация, CSV-экспорт
- Audit — журнал действий staff

## Локальный запуск

Нужен запущенный backend на `:4000`.

```bash
npm install
npm run dev
```

## Docker

Из корня workspace:

```bash
docker compose up -d --build crm
```
