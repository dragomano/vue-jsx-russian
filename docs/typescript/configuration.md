# Конфигурация {#configuration}

Vue JSX типизирован на чистом TypeScript — редакторный плагин не нужен. На этой странице разобрана настройка `tsconfig`, использование типов JSX и их расширение.

## tsconfig {#tsconfig}

```json [tsconfig.json]
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "vue-jsx"
  }
}
```

- `jsx: "preserve"` сохраняет синтаксис JSX нетронутым, чтобы его скомпилировал плагин Vue JSX; TypeScript при этом только проверяет типы JSX-выражений.
- `jsxImportSource` выбирает `vue-jsx/jsx-runtime`, который экспортирует пространство имён `JSX`, по которому TypeScript проверяет места вызова JSX.

`jsxImportSource` обязателен: глобального пространства имён `JSX` не существует, поэтому классический режим JSX без `jsxImportSource` проверкой типов не покрывается.

### Смешанная кодовая база React/Vue {#mixed-react-vue-codebase}

В смешанной кодовой базе React/Vue, где используется общий `tsconfig`, укажите режим для отдельного файла через директиву:

```tsx
/** @jsxImportSource vue-jsx */
```

## Импорт типов JSX {#importing-jsx-types}

Глобального пространства имён `JSX` нет. В позициях типов импортируйте пространство имён явно:

```ts
import type { JSX } from 'vue-jsx'

type Element = JSX.Element
type DivAttrs = JSX.IntrinsicElements['div']
```

## Глобальные типы JSX {#global-jsx-types}

Если вам всё же нужно глобальное пространство имён `JSX`, напишите собственный `global.d.ts`:

```ts [global.d.ts]
import type { JSX as VueJSX } from 'vue-jsx'

declare global {
  namespace JSX {
    type Element = VueJSX.Element
    type ElementChildrenAttribute = VueJSX.ElementChildrenAttribute
    type IntrinsicElements = VueJSX.IntrinsicElements
    type IntrinsicAttributes = VueJSX.IntrinsicAttributes
    type LibraryManagedAttributes<Component, Props> = VueJSX.LibraryManagedAttributes<
      Component,
      Props
    >
  }
}
```

Так `JSX.Element`, `JSX.IntrinsicElements` и подобные снова доступны в позициях типов без импортов.

## Расширение типов JSX {#extending-the-jsx-types}

Пространство имён `JSX` — обычное экспортируемое пространство имён, поэтому библиотеки и приложения могут расширять его через расширение модуля:

```ts [jsx.d.ts]
export {}

declare module 'vue-jsx' {
  namespace JSX {
    interface IntrinsicElements {
      'user-card': {
        name: string
        compact?: boolean
        onSelect?: (event: CustomEvent<[string]>) => void
      }
    }
  }
}
```

После расширения `<user-card>` проверяется строго, а остальные неизвестные элементы по-прежнему опираются на разрешающую индексную сигнатуру `[name: string]: any`. Полный пример — в разделе [Пользовательские элементы](../features/custom-elements).

### Правила {#rules}

Расширение работает при соблюдении двух правил:

- Файл должен быть модулем. Оставьте хотя бы один импорт или экспорт верхнего уровня (`export {}` выше). В скриптовом файле `declare module 'vue-jsx'` превращается в объявление внешнего модуля, которое перекрывает настоящий пакет, и все типы, экспортируемые из `vue-jsx`, исчезают.
- Расширяйте модуль, указанный в `jsxImportSource`. Расширение внутреннего пакета `@vue-jsx/runtime` никак не влияет на проверку JSX.

### Точки расширения {#extension-points}

Другие точки расширения покрывают пропсы, общие для многих элементов:

```ts
export {}

declare module 'vue-jsx' {
  // доступно у любого компонента
  namespace JSX {
    interface IntrinsicAttributes {
      'v-focus'?: boolean
    }
  }
  // доступно у любого нативного HTML-элемента
  interface HTMLAttributes {
    'v-focus'?: boolean
  }
}
```

Сливаются только члены, объявленные через `interface`. `JSX.Element` и `JSX.LibraryManagedAttributes` — это псевдонимы типов, и их повторное объявление в расширении молча игнорируется.

## Связанные страницы {#related-pages}

- [Типы компонентов](./component-types) — как пропсы, слоты, emit и `ref` доходят до места вызова, и какие вспомогательные типы нужны обобщённым компонентам.
- [Плагин Volar](./volar) — необязательная поддержка типов в редакторе и при проверке из командной строки для синтаксиса директив и макросов, и в `.tsx`, и в `.vue` файлах.
