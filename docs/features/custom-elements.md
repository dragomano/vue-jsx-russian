# Пользовательские элементы {#custom-elements}

Vue JSX умеет как использовать существующие пользовательские элементы, так и определять новые. Один и тот же синтаксис JSX работает с Virtual DOM и Vapor Mode.

## Использование пользовательского элемента {#using-a-custom-element}

Имена тегов в нижнем регистре, содержащие дефис, автоматически распознаются как пользовательские элементы. Опция компилятора `isCustomElement` не требуется.

```tsx
export default () => (
  <user-card name="Ada Lovelace">
    <span slot="avatar">AL</span>
  </user-card>
)
```

Стандартный атрибут `slot` можно использовать, чтобы передать содержимое в именованный нативный слот.

> [!TIP]
> Имена пользовательских элементов должны содержать дефис. Именно так Vue JSX
> отличает `<user-card>` от нативных HTML-элементов и компонентов Vue, таких как
> `<UserCard>`.

## Определение пользовательского элемента {#defining-a-custom-element}

Используйте `defineCustomElement` из Vue для вывода в Virtual DOM или `defineVaporCustomElement` для вывода в Vapor.

::: code-group

```tsx [Virtual DOM]
import { defineCustomElement } from 'vue'

const UserCard = defineCustomElement(
  (props: { name: string }) => () => (
    <article>
      <slot name="avatar" />
      <strong>{props.name}</strong>
    </article>
  ),
  {
    props: {
      name: { type: String, required: true },
    },
  },
)
```

```tsx [Vapor Mode]
import { defineVaporCustomElement } from 'vue'

const UserCard = defineVaporCustomElement(
  (props: { name: string }) => (
    <article>
      <slot name="avatar" />
      <strong>{props.name}</strong>
    </article>
  ),
  {
    props: {
      name: { type: String, required: true },
    },
  },
)
```

:::

Зарегистрируйте конструктор в браузере перед использованием его тега:

```ts
if (!customElements.get('user-card')) {
  customElements.define('user-card', UserCard)
}
```

Такая проверка полезна при разработке, поскольку реестр пользовательских элементов не допускает повторного определения одного и того же имени. При использовании SSR регистрируйте элементы, доступные только в браузере, из клиентской точки входа.

## Пропсы и атрибуты {#props-and-attributes}

Аннотация TypeScript описывает пропсы для проверки типов. Опция `props` в рантайме указывает Vue, какие HTML-атрибуты нужно отслеживать, и включает преобразования, например `Number` и `Boolean`.

```tsx
const ProgressRing = defineVaporCustomElement(
  (props: { value: number; compact: boolean }) => (
    <output>{props.compact ? props.value : `${props.value}%`}</output>
  ),
  {
    props: {
      value: Number,
      compact: Boolean,
    },
  },
)
```

```html
<progress-ring value="75" compact></progress-ring>
```

## События {#events}

События, испускаемые пользовательским элементом Vue, отправляются как нативные объекты `CustomEvent`. Переданные аргументы доступны через `event.detail`.

```tsx
const UserCard = defineVaporCustomElement(
  (props: { name: string }, { emit }) => (
    <button onClick={() => emit('select', props.name)}>{props.name}</button>
  ),
  {
    props: { name: String },
    emits: ['select'],
  },
)

export default () => (
  <user-card
    name="Ada"
    onSelect={(event: CustomEvent<[string]>) => {
      console.info(event.detail[0])
    }}
  />
)
```

## Shadow DOM и стили {#shadow-dom-and-styles}

Пользовательские элементы Vue по умолчанию используют Shadow DOM. Передавайте CSS через `styles` или устанавливайте `shadowRoot: false`, если элемент должен отрисовываться в обычном DOM.

```tsx
const UserCard = defineVaporCustomElement(render, {
  styles: [`:host { display: block; }`, `article { border: 1px solid #d8dee4; padding: 12px; }`],
  shadowRoot: true,
})
```

## Добавление строгих типов JSX {#adding-strict-jsx-types}

Неизвестные имена пользовательских элементов допускаются, поэтому сторонние элементы работают без дополнительной настройки. Библиотека или приложение может дополнить `JSX.IntrinsicElements`, чтобы проверять пропсы и события конкретного элемента:

```ts [jsx.d.ts]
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

export {}
```

После дополнения `<user-card>` получает автодополнение и проверку типов, а остальные пользовательские элементы остаются доступными.

`export {}` здесь важен: файл с дополнением должен быть модулем. Без `import` или `export` верхнего уровня `declare module 'vue-jsx'` превращается в объявление внешнего модуля, которое перекрывает настоящий пакет, и все типы, экспортируемые из `vue-jsx`, исчезают. Полный набор точек расширения см. в разделе [Расширение типов JSX](../typescript/configuration#extending-the-jsx-types).
