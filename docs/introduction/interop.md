# Режим Vapor {#vapor-mode}

По умолчанию Vue JSX компилирует обычный JSX в Vue Virtual DOM. Vapor — необязательный режим вывода, который требует Vue 3.6 или новее.

## Включение Vapor глобально {#enable-vapor-globally}

Установите `vapor: true`, когда приложение полностью построено на Vapor:

```ts [vite.config.ts]
import { defineConfig } from 'vite'
import vueJsx from 'vue-jsx/vite'

export default defineConfig({
  plugins: [
    vueJsx({
      vapor: true,
    }),
  ],
})
```

Подключайте корневой компонент через `createVaporApp`:

```ts [main.ts]
import { createVaporApp } from 'vue'
import App from './App.tsx'

createVaporApp(App).mount('#app')
```

## Постепенное включение {#opt-in-incrementally}

Включать Vapor для всего проекта не обязательно. При значении `vapor: false` по умолчанию компилятор включает Vapor для:

- файлов, оканчивающихся на `.vapor.jsx` или `.vapor.tsx`;
- JSX, принадлежащих `defineVaporComponent` или `defineVaporCustomElement`.

```tsx
import { defineVaporComponent } from 'vue'

export const Counter = defineVaporComponent((props: { count: number }) => {
  return <button>{props.count}</button>
})
```

Обычные компоненты и файлы продолжают компилироваться в Virtual DOM.

## Смешивание режимов отрисовки {#mixing-rendering-modes}

Подключайте `vaporInteropPlugin` из Vue, когда дерево компонентов пересекает границу между компонентами Virtual DOM и Vapor.

### Vapor внутри приложения на Virtual DOM {#vapor-inside-a-virtual-dom-app}

```ts [main.ts]
import { createApp, vaporInteropPlugin } from 'vue'
import App from './App.tsx'

createApp(App).use(vaporInteropPlugin).mount('#app')
```

Оставьте `vapor` в значении по умолчанию `false`, а для поддерева Vapor используйте `defineVaporComponent` или файл `.vapor.tsx`.

### Virtual DOM внутри приложения на Vapor {#virtual-dom-inside-a-vapor-app}

```ts [main.ts]
import { createVaporApp, vaporInteropPlugin } from 'vue'
import App from './App.vapor.tsx'

createVaporApp(App).use(vaporInteropPlugin).mount('#app')
```

Размещайте компоненты Virtual DOM в обычных файлах и определяйте их через `defineComponent`.

## Вспомогательные функции рантайма Vapor {#vapor-runtime-helpers}

Точка входа `vue-jsx/vapor` предоставляет вспомогательные функции Vapor под привычными именами:

```ts
import { For, KeepAlive, Teleport, Transition, TransitionGroup, h } from 'vue-jsx/vapor'
```

Эта точка входа меняет только импорты рантайма. Компиляция по-прежнему определяется опцией `vapor`, именем файла или границей компонента Vapor.
