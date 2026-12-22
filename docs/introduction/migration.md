# Руководство по миграции {#migration-guide}

## Миграция с `vue-jsx-vapor` {#from-vue-jsx-vapor}

Версия 3.3 переносит основной пакет в `vue-jsx` и меняет вывод компилятора
по умолчанию на Virtual DOM.

### Переименование пакета {#rename-the-package}

```diff
- pnpm add vue-jsx-vapor
+ pnpm add vue-jsx
```

Обновите импорты плагина и рантайма типов:

```diff
- import vueJsxVapor from 'vue-jsx-vapor/vite'
+ import vueJsx from 'vue-jsx/vite'
```

```diff
{
  "compilerOptions": {
-   "jsxImportSource": "vue-jsx-vapor"
+   "jsxImportSource": "vue-jsx"
  }
}
```

Сопутствующие пакеты со scope теперь называются `@vue-jsx/compiler`,
`@vue-jsx/runtime`, `@vue-jsx/macros` и `@vue-jsx/eslint`.

### Переименование префикса правил ESLint {#rename-the-eslint-rule-prefix}

Плагин `@vue-jsx/eslint` регистрирует свои правила под префиксом `vue-jsx/`:

```diff
- 'vue-jsx-vapor/define-style': 'warn',
- 'vue-jsx-vapor/jsx-sort-props': 'warn',
+ 'vue-jsx/define-style': 'warn',
+ 'vue-jsx/jsx-sort-props': 'warn',
```

### Выбор режима отрисовки {#choose-the-rendering-mode}

Старый пакет компилировал в Vapor по умолчанию и использовал `interop: true` для
смешанных проектов и проектов на Virtual DOM. Новый пакет по умолчанию
компилирует в Virtual DOM:

```ts
import vueJsx from 'vue-jsx/vite'

export default {
  plugins: [vueJsx()],
}
```

Чтобы сохранить поведение приложения, которое использовало вывод Vapor по
умолчанию, добавьте `vapor: true`:

```ts
vueJsx({
  vapor: true,
})
```

Удалите старую опцию `interop`. Чтобы переходить на Vapor постепенно, оставьте
`vapor: false` и используйте `.vapor.tsx`, `.vapor.jsx`, `defineVaporComponent`
или `defineVaporCustomElement`.

### Обновление импортов рантайма Vapor {#update-vapor-runtime-imports}

Псевдонимы Vapor, такие как `h`, `For` и `Transition`, доступны в `vue-jsx/vapor`:

```ts
import { For, Transition, h } from 'vue-jsx/vapor'
```

### Проверка версии Vue {#check-the-vue-version}

Вывод Virtual DOM работает с Vue 3. Вывод Vapor требует Vue 3.6 или новее.

## Миграция с Babel Vue JSX {#from-babel-vue-jsx}

1. Замените `@vitejs/plugin-vue-jsx` (или эквивалентный плагин Babel) на
   интеграцию `vue-jsx` для вашего бандлера.
2. Установите `jsxImportSource` в `vue-jsx`.
3. Начните с режима Virtual DOM по умолчанию, чтобы привычные контракты
   компонентов Vue JSX остались знакомыми.
4. Включите [Режим Vapor](./interop) отдельно, когда приложение будет готово к
   семантике компонентов Vapor и Vue 3.6.

Vue JSX поддерживает директивы Vue прямо в TSX. Различия в синтаксисе описаны
на странице [Директивы](../features/directives).

## Замена глобальных типов JSX {#replace-global-jsx-types}

Пакет `vue-jsx` не регистрирует глобальное пространство имён `JSX`. Код, который
ссылается на `JSX.Element`, `JSX.IntrinsicElements` и подобное в позициях типа,
должен явно импортировать пространство имён:

```ts
import type { JSX } from 'vue-jsx'
```

Если в большой кодовой базе глобальное пространство имён `JSX` упоминается
слишком часто, чтобы обновить всё сразу, его можно восстановить в файле
`global.d.ts`. Готовый пример приведён в разделе
[Настройка TypeScript](../typescript/configuration).
