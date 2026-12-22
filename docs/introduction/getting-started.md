# Начало работы {#getting-started}

Vue JSX — высокопроизводительный JSX-компилятор для Vue, написанный на Rust и работающий на базе Oxc. По умолчанию он генерирует код Vue Virtual DOM, а при необходимости может генерировать и код для Vapor Mode.

Это руководство предполагает, что читатель знаком с Vue и Vite.

## Требования {#requirements}

- Режим Virtual DOM поддерживает Vue 3.
- Режим Vapor требует Vue 3.6 или новее.

## Установка {#installation}

```bash
# Плагин
pnpm add vue-jsx

# Рантайм
pnpm add vue@3.6.0-rc.20
```

## Настройка Vite {#vite-configuration}

```ts [vite.config.ts]
import { defineConfig } from 'vite'
import vueJsx from 'vue-jsx/vite'

export default defineConfig({
  plugins: [vueJsx()],
})
```

Такая конфигурация компилирует обычные файлы `.jsx` и `.tsx` в Vue Virtual DOM. Обратитесь к разделу [Режим Vapor](./interop), когда нужен вывод Vapor.

## Настройка TypeScript {#typescript-configuration}

```json [tsconfig.json]
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "vue-jsx"
  }
}
```

`jsxImportSource` определяет типы JSX и объявления автоматического рантайма JSX.

По умолчанию глобальное пространство имён `JSX` отсутствует. Чтобы использовать эти типы в позициях типа, восстановить глобальное пространство имён `JSX` или расширить типы через дополнение модуля, обратитесь к разделу [Настройка TypeScript](../typescript/configuration).

Дополнительные синтаксические преобразования и поддержка типов для них описаны в разделах [Макросы](../features/macros) и [Директивы](../features/directives).
