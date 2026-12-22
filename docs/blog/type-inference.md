# Вывод типов: пропсы, `ref` и дочерние элементы на чистом TypeScript {#type-inference-props-refs-and-children-in-pure-typescript}

Vue JSX 3.3 превращает обычный вывод типов компонентов в возможность TypeScript. При `jsxImportSource: "vue-jsx"` TypeScript читает пространство имён JSX, экспортируемое из `vue-jsx/jsx-runtime`, и это пространство имён объясняет компилятору, как должны выглядеть компоненты Vue в местах вызова JSX — включая новый TypeScript 7 (нативный порт tsgo), где всё работает из коробки.

Ключевой момент — `JSX.LibraryManagedAttributes`. TypeScript обращается к этому типу каждый раз, когда проверяет `<Comp ... />`. Vue JSX использует эту точку расширения, чтобы дополнить пропсы компонента: обычные пропсы остаются обычными, собственные события превращаются в `onXxx`, `ref` указывает на опубликованный тип, а дочерние элементы JSX проверяются как слоты Vue. Компоненты Vapor идут тем же путём: компоненты, обёрнутые в `defineVaporComponent`, и обычные функциональные компоненты vapor получают тот же вывод пропсов, событий, слотов и опубликованного `ref`, что и компоненты Virtual DOM.

[English](https://vuejsx.dev/blog/type-inference)

<script setup>
import inferenceCode from './examples/type-inference-vapor.tsx?raw'
</script>

## Точка входа {#the-entry-point}

Единственная стандартная настройка TypeScript — это JSX-runtime:

```json
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "vue-jsx"
  }
}
```

`vue-jsx/jsx-runtime` экспортирует пространство имён JSX, которое TypeScript разрешает через `jsxImportSource`.

Все правила, которые TypeScript применяет при проверке JSX, берутся из этого пространства имён: что считается элементом, откуда читаются пропсы и дочерние элементы и как они расширяются. Оно определено в `packages/runtime/src/jsx.ts`:

```ts
export namespace JSX {
  export type Element = RenderResult

  export interface ElementAttributesProperty {
    $props: {}
  }

  export interface ElementChildrenAttribute {
    'v-slots': {}
  }

  export interface IntrinsicElements extends NativeElements {
    [name: string]: any
  }

  export interface IntrinsicAttributes extends ReservedProps {
    class?: ClassValue | undefined
    style?: StyleValue | undefined
  }

  export type LibraryManagedAttributes<Component, Props> = // ...
}
```

`ElementAttributesProperty` заставляет компоненты Vue в стиле конструктора открывать свои JSX-пропсы через `$props`. `ElementChildrenAttribute` направляет проверку дочерних элементов на тип пропа `v-slots`. Реальная адаптация на уровне типов остаётся за `LibraryManagedAttributes`.

## Что делает LibraryManagedAttributes {#what-librarymanagedattributes-does}

Вот важная часть типа из деклараций runtime:

<details> <summary>Развернуть полный тип <code>LibraryManagedAttributes</code></summary>

```ts
export type LibraryManagedAttributes<Component, Props> = Omit<Props, 'ref'> &
  (Component extends abstract new (...args: any[]) => infer Instance
    ? {
        ref?: NodeRef<
          ExtractExposed<
            Props,
            'exposed' extends keyof Instance
              ? string extends keyof NonNullable<NonNullable<Instance['exposed']>>
                ? Instance
                : UnwrapRef<Instance['exposed']>
              : Instance
          >
        >
      } & ('v-slots' extends keyof Props
        ? {}
        : '$slots' extends keyof Instance
          ? SlotsToProps<Instance['$slots'] & {}>
          : 'slots' extends keyof Instance
            ? SlotsToProps<Instance['slots'] & {}>
            : {})
    : Component extends (
          props: any,
          ctx: {
            slots: infer Slots
            attrs: any
            emit: infer Emit
            expose: (exposed: infer Exposed extends Record<string, any>) => void
          },
        ) => any
      ? {
          ref?: 'ref' extends keyof Props
            ? Props['ref']
            : NodeRef<
                string extends keyof Exposed
                  ? NativeElement | VaporComponentInstance
                  : UnwrapRef<Exposed>
              >
        } & EmitFnToProps<Emit, keyof Props> &
          ('v-slots' extends keyof Props ? {} : SlotsToProps<Slots & {}>)
      : {
          ref?: VNodeRef
        })
```

</details>

У типа три ветви.

1. Компоненты-конструкторы, включая компоненты, возвращаемые `defineComponent` из Vue, предоставляют тип экземпляра. Vue JSX читает из него `$props`, `$slots` или `slots`, а также необязательную форму `exposed`.

2. Прямые функциональные компоненты передают свои сведения через сигнатуру функции: первый параметр — для пропсов, второй — для `slots`, `emit` и `expose`.

3. Неизвестные компоненты используют обычный `VNodeRef` из Vue.

## Пропсы и события {#props-and-emits}

Обычные пропсы — самая простая часть: после удаления `ref` исходный тип `Props` остаётся в типе атрибутов. Поэтому литеральные пропсы, обобщённые пропсы, объединения и обязательные пропсы по-прежнему ведут себя как в обычном TypeScript.

События добавляются только для компонентов в стиле функции. Помощник небольшой:

```ts
export type EmitFnToProps<T, ExcludeKeys extends PropertyKey = ''> = T extends (
  event: infer Event extends string,
  ...args: infer Args
) => any
  ? string extends Event
    ? {}
    : {
        readonly [
          K in Event as `on${Capitalize<K>}` extends ExcludeKeys ? never : `on${Capitalize<K>}`
        ]?: (...args: Args) => any
      }
  : {}
```

Если `emit` можно вызвать как `emit('change', value)`, то в месте вызова JSX появляется проп `onChange`, обработчик которого получает те же данные. Если такой проп уже существует, `ExcludeKeys` не даёт помощнику сгенерировать дублирующий ключ.

```tsx
import { type EmitFn } from 'vue'

const Counter = (
  props: { value: number },
  { emit }: { emit: EmitFn<{ change: [value: number] }> },
) => <button onClick={() => emit('change', props.value + 1)} />

export default () => (
  <Counter
    value={1}
    onChange={(value) => {
      value.toFixed()
    }}
  />
)
```

Никакому плагину редактора не нужно синтезировать `onChange`. Его создаёт `LibraryManagedAttributes` во время собственной проверки JSX средствами TypeScript.

## Ref — это опубликованное {#ref-means-exposed}

В Vue JSX 3.3 `ref` больше не просто передаёт `VNodeRef` как есть: он выводит более точный тип из того, что компонент публикует. Публичный тип компонента уже знает, что компонент публикует; слою JSX остаётся только это извлечь.

```ts
export type NodeRef<T> = ((ref: T | null, refs: Record<string, any>) => void) | Ref | string

declare const exposedType: unique symbol

export type ExtractExposed<Props, Default = never> = typeof exposedType extends keyof Props
  ? Exclude<Props[typeof exposedType], undefined>
  : Default

export type ExposedToProps<T extends Record<string, any>> = string extends keyof T
  ? {}
  : [keyof T] extends [never]
    ? {}
    : {
        readonly [exposedType]?: T
        readonly ref?: NodeRef<T>
      }
```

Для компонентов-конструкторов `LibraryManagedAttributes` ищет поле `exposed` в экземпляре компонента. Если оно конкретное, `ref` получает `UnwrapRef<Instance['exposed']>`. Если опубликованный объект слишком широкий, происходит откат к полному типу экземпляра.

Для прямых функциональных компонентов параметр `ctx.expose()` становится целью `ref`:

```tsx
import { computed, type Ref } from 'vue'

const Doubler = (
  props: { count: number },
  { expose }: { expose: (exposed: { double: Ref<number> }) => void },
) => {
  const double = computed(() => props.count * 2)
  expose({ double })
  return <span>{props.count}</span>
}

export default () => (
  <Doubler
    count={2}
    ref={(exposed) => {
      exposed?.double.toFixed()
    }}
  />
)
```

Обработчик видит `{ double: number } | null`, потому что путь типа проходит через `UnwrapRef`.

## Дочерние элементы — это слоты {#children-are-slots}

Отображение слотов — самая важная часть для пользователей Vue. Дочерние элементы в JSX — это синтаксис, а дочерние элементы во Vue — это слоты. Vue JSX связывает их с помощью `ElementChildrenAttribute` и `SlotsToProps`.

```ts
export type SlotsToProps<
  RawSlots extends SlotsType | Record<string, any> = Record<string, any>,
  Slots = RawSlots extends SlotsType ? SetupContext<EmitsOptions, RawSlots>['slots'] : RawSlots,
> = string extends keyof Slots
  ? {}
  : [keyof Slots] extends [never]
    ? {}
    : {
        readonly 'v-slots'?:
          ('default' extends keyof Slots ? Slots['default'] | Slots : Slots) | NoInfer<NodeChild>
      }
```

Хитрость в том, как сочетаются два типа. Сначала `LibraryManagedAttributes` создаёт типизированный проп `v-slots` с сигнатурами слотов компонента; затем `ElementChildrenAttribute` велит TypeScript проверять дочерние элементы JSX по этому пропу `v-slots`, а не по пропу `children` — он занимает ту позицию, которую в React занимает `children`. В Vue JSX никогда не было концепции пропа `children`, но `v-slots` — уже директива, понятная компилятору, поэтому слой типов и слой компиляции встречаются на одном и том же атрибуте. Когда вы пишете `<Panel>{({ active }) => ...}</Panel>`, TypeScript на самом деле сопоставляет вашу функцию дочерних элементов с `Slots['default'] | Slots` в `v-slots`, а `active` выводится из сигнатуры слота по умолчанию.

Этот помощник делает несколько небольших, но важных вещей:

1. Он принимает и `SlotsType` из Vue, и обычные записи слотов.
2. Он моделирует формы дочерних элементов: если у компонента есть слот `default`, функцию слота можно передать напрямую как дочерние элементы; подходит и полный объект слотов — либо напрямую как дочерние элементы, либо через директиву `v-slots`.

```tsx
import { defineComponent } from 'vue'

const Panel = defineComponent(
  (_, { slots }: { slots: { default?: () => []; footer?: () => [] } }) => {
    return () => <section>{slots.default?.()}</section>
  },
)

export default () => (
  <>
    <Panel>{() => <p />}</Panel>
    <Panel>{{ default: () => <p />, footer: () => <p /> }}</Panel>
    <Panel v-slots={{ default: () => <p />, footer: () => <p /> }} />
  </>
)
```

## Почему это снимает требование плагина редактора {#why-this-removes-the-editor-plugin-requirement}

Старые схемы типизации JSX часто зависели от плагинов редактора, потому что обычный TypeScript не видел в месте вызова JSX достаточно вью-специфичного намерения. Плагину приходилось создавать виртуальный файл или дополнительный контекст типов, чтобы пропсы, события, слоты и `ref` можно было проверять как во Vue.

Vue JSX 3.3 переносит это намерение в декларации пакета:

1. `jsxImportSource` выбирает `vue-jsx/jsx-runtime`.
2. Runtime предоставляет пространство имён `JSX`.
3. TypeScript запрашивает у `LibraryManagedAttributes<Component, Props>` итоговый тип атрибутов.
4. Vue JSX отвечает пропсами, сгенерированными `onXxx`, типизированным `ref` и дочерними элементами-слотами через `v-slots`.

Макросы и вспомогательные средства синтаксиса, работающие только в редакторе, по-прежнему могут существовать как необязательные расширения. Они не являются основным сценарием типизации. Для обычной разработки компонентов источником истины служит TypeScript-тип компонента, а вывод типов выполняется в штатном проверщике типов TypeScript.

## Попробуйте {#try-it}

`Stepper` — это обычный функциональный компонент vapor, который задействует сразу все четыре атрибута: типизированные `props` (`init`), `emit`, представленный как `onChange` (с выведенным в обработчике `value: number`), слот `default`, записанный как дочерние элементы (с `ref` `value`, тип которого выведен из сигнатуры слота), и `expose`, попадающий в тип обработчика `ref` — отсюда и `reset`.

<BlogRepl :app="inferenceCode" vapor />
```

