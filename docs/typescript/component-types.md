# Типы компонентов {#component-types}

Пропсы, слоты, emit и `expose` доходят до места вызова JSX обычным TypeScript: `JSX.LibraryManagedAttributes` переписывает объявленный тип компонента в атрибуты, которые затем проверяет TypeScript. На этой странице разобрано, что именно выводит это переписывание, где оно останавливается для обобщённых компонентов и какие экспортируемые типы возвращают недостающую часть.

## Что переписывается {#what-gets-rewritten}

| У компонента | В JSX                               |
| ------------ | ----------------------------------- |
| `props`      | сами атрибуты                       |
| `emit`       | пропсы-колбэки `onXxx`              |
| `slots`      | проп `v-slots` и дочерние элементы JSX |
| `exposed`    | целевой тип для `ref`               |

```tsx
const Panel = (props: { step: number }, { slots }: { slots: { default?: (n: number) => any } }) => (
  <div>{slots.default?.(props.step)}</div>
)

export default () => <Panel step={1}>{(n) => <span>{n.toFixed()}</span>}</Panel>
```

`n` — это `number` без каких-либо редакторных инструментов: сигнатура слота входит в тип компонента. [Вывод типов: пропсы, ref и дочерние элементы](../blog/type-inference) разбирает три ветви переписывания — компоненты-конструкторы, функциональные компоненты и неизвестные компоненты.

## Обобщённые пропсы останавливаются на контексте setup {#generic-props-stop-at-the-setup-context}

Аргументы типа выводятся из **атрибутов, записанных на теге**. Всё, что компонент открывает через свой второй параметр (контекст setup) или через тип инстанса, разрешается до этого вывода, поэтому параметр типа, используемый только там, так и не получает аргумент и откатывается к своему ограничению — `unknown`, если ограничения нет:

```tsx
const List = <T,>(props: { items: T[] }, { slots }: { slots: { row?: (item: T) => any } }) => (
  <ul>{slots.row?.(props.items[0])}</ul>
)

// `item` — `unknown` в слоте ниже
export default () => <List items={[{ id: 1 }]}>{{ row: (item) => <li>{item.id}</li> }}</List>
```

- `items` по-прежнему проверяется как `T[]`: пропсы остаются пропсами.
- `item` внутри слота — `unknown`, а с `T extends string | number` — `string | number`, то есть ограничение, а не аргумент типа.
- Явный аргумент типа, `<List<{ id: number }>>`, меняет только пропсы: `v-slots` был сгенерирован во время переписывания, когда `T` уже подставили.

Исправление: объявляйте слоты, emit и опубликованные значения прямо в пропсах, где TypeScript выведет их по тегу, — или позвольте `defineComponent` / `defineVaporComponent` объявить их за вас.

## Хелперы для пропсов {#the-props-helpers}

Три экспортируемых типа превращают часть контекста setup в проп:

- `SlotsToProps<Slots>` — сигнатуры слотов в виде одного необязательного пропа `v-slots`.
- `ExposedToProps<Exposed>` — целевой тип для `ref` плюс внутренний маркерный ключ.
- `SetupContextToProps<Emits, Slots, Exposed>` — emit, слоты и опубликованные значения вместе.

Они экспортируются из `vue-jsx`:

```ts
import type { ExposedToProps, SlotsToProps, SetupContextToProps } from 'vue-jsx'
```

### SlotsToProps {#slotstoprops}

```tsx
import type { SlotsToProps } from 'vue-jsx'

type ListProps<T> = { items: T[] } & SlotsToProps<{ row?: (item: T) => any }>

const List = <T,>(props: ListProps<T>) => <ul>{props.items.length}</ul>

export default () => <List items={[{ id: 1 }]} v-slots={{ row: (item) => <li>{item.id}</li> }} />
```

Теперь `item` — это `{ id: number }`, потому что `v-slots` входит в число атрибутов, по которым TypeScript выводит аргумент типа. Дочерние элементы работают так же — JSX-дочерние элементы проверяются против `v-slots` через `ElementChildrenAttribute`.

`SlotsToProps` принимает и обычную запись слотов, и `SlotsType` из Vue, и расширяет тип возврата каждого слота до `NodeChild`, чтобы в него помещались результаты отрисовки и Virtual DOM, и Vapor.

### ExposedToProps {#exposedtoprops}

```tsx
import type { ExposedToProps } from 'vue-jsx'

type CardProps<T> = { value: T } & ExposedToProps<{ reset: () => void }>

const Card = <T,>(props: CardProps<T>) => <div>{props.value}</div>

export default () => <Card value={1} ref={(exposed) => exposed?.reset()} />
```

`ExposedToProps<T>` добавляет внутренний маркерный ключ и типизирует `ref` как `NodeRef<T>`, поэтому `exposed` — это `{ reset: () => void } | null`, та же форма, что и у компонента без обобщённых типов, полученная из `ctx.expose()`.

### SetupContextToProps {#setupcontexttoprops}

`SetupContextToProps<Emits, Slots, Exposed>` — это весь контекст сразу: пересечение `EmitsToProps`, `SlotsToProps` и `ExposedToProps`.

```tsx
import type { SetupContextToProps } from 'vue-jsx'

type ListProps<T> = { items: T[] } & SetupContextToProps<
  { change: [value: T] },
  { row?: (item: T) => any },
  { first: T }
>

const List = <T,>(props: ListProps<T>) => <ul>{props.items.length}</ul>

export default () => (
  <List
    items={[1, 2, 3]}
    onChange={(value) => value.toFixed()}
    ref={(exposed) => exposed?.first.toFixed()}
  >
    {{ row: (item) => <li>{item.toFixed()}</li> }}
  </List>
)
```

## defineComponent и defineVaporComponent {#definecomponent-and-definevaporcomponent}

`vue-jsx` экспортирует оба: `defineComponent` для компонентов Virtual DOM и `defineVaporComponent` для компонентов Vapor. Они принимают ту же сигнатуру setup, которую вы написали бы руками, и помещают emit, слоты и опубликованные значения в пропсы возвращаемого компонента — то есть в позицию, из которой выводятся атрибуты. Поэтому параметр типа доходит до параметров слотов, `ref` и пропсов событий:

```tsx
import { defineComponent } from 'vue-jsx'

const List = defineComponent(
  <T,>(
    props: { items: T[] },
    ctx: {
      emit: (e: 'change', v: T) => void
      slots: { row?: (item: T) => any }
      expose: (exposed?: { reset: () => void }) => void
    },
  ) => {
    ctx.expose({ reset: () => {} })
    return () => <ul>{props.items.length}</ul>
  },
)

export default () => (
  <List
    items={[{ id: 1 }]}
    onChange={(value) => value.id}
    ref={(exposed) => exposed?.reset()}
    v-slots={{ row: (item) => <li>{item.id}</li> }}
  />
)
```

Что даёт каждая часть типа контекста:

- `slots`: достаточно обычной записи слотов, `SlotsType` не обязателен. Принимаются оба варианта, и `T` доходит до параметров слотов — и как дочерние элементы, и как `v-slots`.
- `expose`: тип параметра — это то, во что разрешается `ref`, вместе с `T`.
- `emit`: пропсы событий выводятся из сигнатуры `emit`, поэтому `onXxx` появляется вообще без объявления `emits`, а полезная нагрузка сохраняет `T`.

`defineVaporComponent` ведёт себя так же, только setup возвращает блок, а не функцию отрисовки:

```tsx
import { defineVaporComponent } from 'vue-jsx'

const VaporList = defineVaporComponent(
  <T,>(
    props: { items: T[] },
    ctx: {
      emit: (e: 'change', v: T) => void
      slots: { row?: (item: T) => any }
      expose: (exposed?: { reset: () => void }) => void
    },
  ) => {
    ctx.expose({ reset: () => {} })
    return <ul>{props.items.length}</ul>
  },
)

export default () => (
  <VaporList items={[{ id: 1 }]} ref={(exposed) => exposed?.reset()}>
    {(item) => <li>{item.id}</li>}
  </VaporList>
)
```

## Что использовать {#which-to-use}

| Ситуация                                                | Что использовать                                |
| ------------------------------------------------------- | ----------------------------------------------- |
| обычный компонент с аннотированным контекстом           | ничего дополнительного, вывод уже полный        |
| обобщённый компонент, дочерние элементы должны видеть `T` | `SlotsToProps` в пропсах                         |
| обобщённый компонент, `ref` должен видеть `T`            | `ExposedToProps` в пропсах                       |
| обобщённый компонент с emit, слотами и опубликованными значениями | `SetupContextToProps`                |
| обобщённый компонент без вспомогательных пропсов в исходном коде | `defineComponent` / `defineVaporComponent` |
