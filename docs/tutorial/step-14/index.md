---
aside: false
prev: false
next: false
---

# HyperScript {#hyperscript}

<script setup>
import appCode from './app.tsx?raw'
import appVaporCode from './app-vapor.tsx?raw'
import appVaporSolvedCode from './app-vapor-solved.tsx?raw'
import { getDefaultFiles } from '../template'
import { ref } from 'vue'

const files = ref(getDefaultFiles())
const apps = {
  app: { 'src/App.tsx': appCode },
  solved: { 'src/App.tsx': appCode },
  vapor: { 'src/App.tsx': appVaporCode },
  vaporSolved: { 'src/App.tsx': appVaporSolvedCode },
}
</script>

<jsx-repl :files :apps prev="/tutorial/step-13/" next="/tutorial/step-15/">

Помимо JSX, `vue-jsx/vapor` также предоставляет функцию `h` для ручного создания узлов Vapor. Такой стиль обычно называют HyperScript. Он полезен, когда требуется более тонкий контроль над созданием узлов.

## Базовое использование {#basic-usage}

Функция `h()` в Vapor похожа на `h()` для Virtual DOM, однако если вы передаёте аргумент `children`, то должны явно указать и аргумент `props`.

```tsx
h(type, props?, children?)
```

Например, следующий код создаёт простой элемент `div`:

```tsx
import { h } from 'vue-jsx/vapor'
export default () => h('div', null, 'hello')
```

## Реактивные значения необходимо оборачивать в функции {#reactive-values-need-to-be-wrapped-in-functions}

В режиме Vapor при передаче реактивных значений их, как правило, необходимо оборачивать в функции, чтобы среда выполнения могла отслеживать их изменения.

### Динамический компонент {#dynamic-component}

Для динамических компонентов используйте функцию, возвращающую текущий компонент:

```tsx
h(Fragment, null, [() => h('El' + props.type)])
```

### Динамические пропсы {#dynamic-props}

Для динамических пропсов также необходимо передавать функцию:

```tsx
h('div', { id: () => props.id })
```

### Объединение пропсов {#merging-props}

Если нужно объединить несколько объектов пропсов, можно передать массив в `$:`, обернув каждый объект в функцию.

```tsx
h('div', { $: [() => ({ id: props.id }), () => attrs] })
```

### Проп `ref` {#ref-prop}

Проп `ref` поддерживает как реактивные переменные, так и функции обратного вызова (колбэки).

```tsx
const divRef = shallowRef()
h('div', { ref: divRef })
h('div', { ref: (el) => (divRef.value = el) })
```

## `children` {#children}

Аргумент `children` может содержать как один дочерний узел, так и массив дочерних узлов:

```tsx
h('div', null, 'hello')
h('div', null, ['hello', () => world])
```

::: warning
Чтобы гидратация работала, отрисовывайте дочерние элементы как функцию: `h('div', null, () => h('b', null, 'text'))`, а не `h('div', null, h('b', null, 'text'))`.
:::

### Слот по умолчанию {#default-slot}

Слот по умолчанию можно передать непосредственно в виде функции:

```tsx
h(Comp, null, (slotProps) => ['hello', () => slotProps.foo])
```

### Несколько слотов {#multiple-slots}

Для передачи нескольких слотов необходимо использовать объект:

```tsx
h(Comp, null, {
  default: (slotProps) => ['hello', () => slotProps.foo],
  other: () => 'other slot',
})
```

## Зачем оборачивать значения в функции? {#why-wrap-values-in-functions}

В режиме Vapor аргументы, передаваемые в `h()`, не преобразуются автоматически в реактивные выражения, как это происходит в шаблонах или JSX. Если значение обёрнуто в функцию, среда выполнения сможет повторно вычислять его при необходимости и корректно отслеживать зависимости.

Это можно представить так:

- Статические значения — передавайте напрямую.
- Динамические значения — передавайте в виде функций.

## Когда следует использовать `h()`? {#when-should-you-use-h}

Функция `h()` полезна в следующих случаях:

- когда требуется вручную управлять созданием узлов;
- при написании низкоуровневой логики среды выполнения;
- когда необходимо динамически создавать компоненты, пропсы или слоты.

## Отличия от JSX {#difference-from-jsx}

В JSX многие выражения автоматически преобразуются компилятором. При использовании `h()` нужно явно указывать, какие значения являются динамическими.

Например, следующие два варианта выражают одну и ту же идею:

```tsx
<>{<DynamicComponent.value />}</>
```

```tsx
h(Fragment, null, [() => h(DynamicComponent.value)])
```

Теперь попробуйте сами — оберните динамические значения в функции, чтобы вызовы `h()` в примере оставались реактивными.

</jsx-repl>
