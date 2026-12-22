# Компоненты {#components}

## Именование компонентов {#component-naming}

Vue JSX следует стандартному соглашению об именовании в JSX:

```tsx
import UserCard from './UserCard'

export function App() {
  return (
    <div>
      <UserCard />
      <UserCard.Header />
    </div>
  )
}
```

Теги, начинающиеся со строчной буквы, всегда трактуются как встроенные элементы, включая неизвестные теги и теги в kebab-case. Они не разрешаются как компоненты Vue:

```tsx
<button />       // Native HTML element
<my-widget />    // Element tag, not a component
```

Для компонентов Vue используйте идентификатор с заглавной буквы или точечное выражение. Это делает разрешение компонентов однозначным и позволяет избежать изменения смысла существующего компонента, если в будущем HTML получит новый нативный элемент.

## Определение компонента {#defining-a-component}

`defineComponent` определяет компонент Virtual DOM, а `defineVaporComponent` — компонент Vapor. Обе функции принимают функцию `setup` или объект опций с `setup`:

```tsx
import { defineComponent, defineVaporComponent } from 'vue-jsx'

// Virtual DOM: setup возвращает функцию рендеринга.
const Counter = defineComponent((props: { count: number }) => {
  return () => <button>{props.count}</button>
})

// Vapor: setup возвращает сам блок.
const VaporCounter = defineVaporComponent((props: { count: number }) => (
  <button>{props.count}</button>
))
```

```tsx
// Форма с объектом опций тоже работает для любой из двух точек входа.
const Counter = defineComponent({
  props: { count: Number },
  setup(props) {
    return () => <button>{props.count}</button>
  },
})
```

### Источник импорта {#import-source}

`vue-jsx` экспортирует обе функции. В отличие от `vue`, они по умолчанию устанавливают `inheritAttrs` в `false` и используют атрибуты как пропсы, поэтому пропсы не нужно объявлять заранее:

```ts
import { defineComponent, defineVaporComponent } from 'vue-jsx'
```

### `inheritAttrs` по умолчанию равен `false` {#inheritattrs-defaults-to-false}

Атрибуты не применяются к корневому элементу автоматически. Они остаются в `attrs`, и компонент сам решает, на какой элемент их распространить:

```tsx
import { defineVaporComponent } from 'vue-jsx'

const Button = defineVaporComponent(() => <button>Click</button>)

// Отрисовывает `<button>Click</button>`; `data-test` не применяется к корню.
export default () => <Button data-test="submit" />
```

Передача вниз становится явной. Компонент, который отрисовывает несколько элементов, больше не зависит от того, как Vue угадывает корневой элемент, а компонент-обёртка не может «протечь» атрибутами на элемент, который не подразумевался.

### Атрибуты вместо пропсов {#attributes-stand-in-for-props}

Когда компонент не объявляет опцию `props`, атрибуты передаются в `setup` как его первый аргумент. Это тот же объект, который возвращает `useAttrs()`, поэтому обращение к `props.title` работает, даже если опция `props` не объявляет `title`:

```tsx
import { defineVaporComponent } from 'vue-jsx'

const Card = defineVaporComponent((props: { title: string }) => (
  <section>
    <h2>{props.title}</h2>
  </section>
))

export default () => <Card title="Hello" />
```

## `For` {#for}

Vue JSX предоставляет `For` для Virtual DOM и `VaporFor` для Vapor Mode. Оба компонента сохраняют типы элемента и индекса, выведенные из `in`, и не требуют специального языкового инструментария для директив.

### Virtual DOM {#virtual-dom}

Импортируйте `For` из `vue-jsx` и верните из слота по умолчанию узел с ключом:

```tsx
import { defineComponent, ref } from 'vue'
import { For } from 'vue-jsx'

export default defineComponent(() => {
  const users = ref([
    { id: 1, name: 'Ada' },
    { id: 2, name: 'Grace' },
  ])

  return () => (
    <ul>
      <For in={users.value}>
        {(user, index) => (
          <li key={user.id}>
            {index}: {user.name}
          </li>
        )}
      </For>
    </ul>
  )
})
```

`For` использует отрисовку списков Vue с ключами на основе Fragment. Указывайте стабильный `key` на корневом узле, который возвращается для каждого элемента, чтобы Vue мог корректно переиспользовать и перемещать существующие узлы.

### Vapor Mode {#vapor-mode}

Используйте `VaporFor`, когда окружающий компонент компилируется в Vapor Mode:

```tsx
import { ref } from 'vue'
import { VaporFor } from 'vue-jsx'

export default () => {
  const users = ref([
    { id: 1, name: 'Ada' },
    { id: 2, name: 'Grace' },
  ])

  return (
    <ul>
      <VaporFor in={users.value}>
        {(user, index) => (
          <li>
            {user.name} at {index.value}
          </li>
        )}
      </VaporFor>
    </ul>
  )
}
```

Слот Vapor получает текущий индекс в виде `ShallowRef<number>`. Обращайтесь к `index.value`, когда индекс используется в JavaScript. JSX-выражения остаются реактивными, когда индекс меняется после вставки, удаления или перемещения элемента.

Также можно импортировать более короткий псевдоним, доступный только в Vapor:

```ts
import { For } from 'vue-jsx/vapor'
```

Этот `For` — тот же компонент, что и `VaporFor`.

### Стабильные ключи в Vapor Mode {#stable-keys-in-vapor-mode}

По умолчанию `VaporFor` использует сам элемент в качестве ключа. Это хорошо работает, когда объекты сохраняют свою идентичность. Используйте `getKey`, если элементы могут заменяться новыми объектами, представляющими ту же запись:

```tsx
<VaporFor in={users.value} getKey={(user) => user.id}>
  {(user, index) => (
    <li>
      {user.value.name} at {index.value}
    </li>
  )}
</VaporFor>
```

При наличии `getKey` слот получает каждый элемент в виде `ShallowRef`. Это позволяет Vapor переиспользовать существующий блок для стабильного ключа, одновременно обновляя `user.value` до последнего объекта элемента.

### Поддерживаемые источники {#supported-sources}

Оба компонента принимают массивы, строки, числа, обычные объекты, а также значения из `Set` и `Map`.

Для массивов и других итерируемых объектов слот получает `(item, index)`. Для обычных объектов — `(value, key, index)`. В `VaporFor` ключи и индексы объектов являются shallow ref.

Предпочитайте эти компоненты, когда нужна отрисовка списков с нативным выводом типов TypeScript. `Array.prototype.map()` по-прежнему подходит для небольших или статичных списков, где поведение обновления по ключам не важно.
