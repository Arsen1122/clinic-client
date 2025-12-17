# Интеграция GraphQL API - Руководство

Этот документ описывает, как интегрирован GraphQL API в клиентское приложение.

## Настройка Apollo Client

Apollo Client настроен в `lib/apollo-client.ts` с поддержкой:
- HTTP для queries и mutations
- WebSocket для subscriptions (только на клиенте)
- Автоматическое добавление JWT токена из localStorage

## Структура GraphQL операций

Все GraphQL операции организованы в `lib/graphql/`:

### Queries (`queries.ts`)
- `ME_QUERY` - текущий пользователь
- `DOCTORS_QUERY` - список врачей
- `SERVICES_QUERY` - список услуг
- `APPOINTMENTS_QUERY` - список записей
- `QUEUE_QUERY` - очередь врача
- `MY_APPOINTMENTS_QUERY` - мои записи

### Mutations (`mutations.ts`)
- `REGISTER_MUTATION` - регистрация
- `LOGIN_MUTATION` - вход
- `CREATE_APPOINTMENT_MUTATION` - создание записи
- `CANCEL_APPOINTMENT_MUTATION` - отмена записи
- `UPDATE_APPOINTMENT_STATUS_MUTATION` - обновление статуса

### Subscriptions (`subscriptions.ts`)
- `QUEUE_UPDATED_SUBSCRIPTION` - обновления очереди
- `APPOINTMENT_STATUS_CHANGED_SUBSCRIPTION` - изменения статуса записи

### Types (`types.ts`)
TypeScript типы для всех GraphQL типов данных.

## Компоненты

### Аутентификация
- `components/auth/LoginForm.tsx` - форма входа
- `components/auth/RegisterForm.tsx` - форма регистрации

### Записи
- `components/appointments/AppointmentBooking.tsx` - форма записи на прием
- `components/appointments/QueueDisplay.tsx` - отображение очереди с subscription
- `components/appointments/MyAppointments.tsx` - список записей пользователя

### Навигация
- `components/Navigation.tsx` - навигационное меню с проверкой аутентификации

## Страницы

- `/` - главная страница
- `/login` - страница входа
- `/register` - страница регистрации
- `/appointments` - страница записи на прием
- `/my-appointments` - страница моих записей

## Аутентификация

Токен JWT сохраняется в `localStorage` после успешного входа или регистрации и автоматически добавляется в заголовки всех GraphQL запросов через `authLink`.

## Real-time обновления

Компонент `QueueDisplay` использует GraphQL Subscription для получения обновлений очереди в реальном времени через WebSocket.

## Обработка ошибок

Все компоненты обрабатывают ошибки GraphQL и отображают их пользователю. При ошибке аутентификации пользователь перенаправляется на страницу входа.

## Переменные окружения

- `NEXT_PUBLIC_GRAPHQL_URL` - URL GraphQL endpoint (по умолчанию: http://localhost:4000/graphql)
- `NEXT_PUBLIC_GRAPHQL_WS_URL` - URL WebSocket endpoint (по умолчанию: ws://localhost:4000/graphql)


