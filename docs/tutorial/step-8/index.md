---
aside: false
prev: false
next: false
---

# Пропсы {#props}

<script setup>
import appCode from './app.tsx?raw'
import appSolvedCode from './app-solved.tsx?raw'
import appVaporCode from './app-vapor.tsx?raw'
import appVaporSolvedCode from './app-vapor-solved.tsx?raw'
import appMacrosSolvedCode from './app-macros-solved.tsx?raw'
import appVaporMacrosSolvedCode from './app-vapor-macros-solved.tsx?raw'
import { getDefaultFiles } from '../template'
import { ref } from 'vue'

const files = ref(getDefaultFiles())
const apps = {
  app: { 'src/App.tsx': appCode },
  solved: { 'src/App.tsx': appSolvedCode },
  vapor: { 'src/App.tsx': appVaporCode },
  vaporSolved: { 'src/App.tsx': appVaporSolvedCode },
  macros: { 'src/App.tsx': appCode },
  macrosSolved: { 'src/App.tsx': appMacrosSolvedCode },
  vaporMacros: { 'src/App.tsx': appVaporCode },
  vaporMacrosSolved: { 'src/App.tsx': appVaporMacrosSolvedCode },
}
</script>

<jsx-repl :files :apps prev="/tutorial/step-7" next="/tutorial/step-9">

Пропсы передаются в первый параметр функционального компонента.

```jsx
const Comp = (props) => <div>{props.foo}</div>
```

## Деструктуризация пропсов

::: warning
В отличие от других JSX-фреймворков, при деструктуризации пропсы теряют реактивность:
:::

```jsx
const Comp = ({ foo }) => <div>{foo} это значение больше не будет обновляться</div>
```

У нас есть два решения:

1. Передавать в качестве пропа непосредственно реактивный объект `ref`:

```jsx
function Comp({ foo }) {
  return <div>{foo.value}</div>
}

export default () => {
  const foo = ref('foo')
  return <Comp foo={foo} />
}
```

Но такой компонент нельзя использовать в шаблонах Vue, поскольку шаблоны Vue автоматически разворачивают (`unwrap`) объекты `ref`.

2. Включить опцию `macros` и обернуть компонент в `defineVaporComponent` или `defineComponent` (для Virtual DOM). Макрос автоматически заменит деструктурированные пропсы на `__props` и добавит префикс `__props.` ко всем используемым пропсам.

```jsx
const Comp = defineVaporComponent(({ foo }) => {
  return <div>{foo}</div>
})
```

Будет преобразовано в:

```jsx
const Comp = defineVaporComponent((__props) => {
  return <div>{__props.foo}</div>
})
```

После этого проп `foo` снова станет реактивным.\
[Подробнее](../../features/macros#definecomponent-definevaporcomponent)

Теперь попробуйте сами — сделайте проп `foo` реактивным.

</jsx-repl>
