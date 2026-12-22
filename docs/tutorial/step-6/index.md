---
aside: false
prev: false
next: false
---

# Отрисовка списков {#list-rendering}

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
const apps  = {
  app: { 'src/App.tsx': appCode },
  solved: { 'src/App.tsx': appSolvedCode },
  vapor: { 'src/App.tsx': appVaporCode },
  vaporSolved: { 'src/App.tsx': appVaporSolvedCode },
  macros: { 'src/App.tsx': appCode },
  macrosSolved: { 'src/App.tsx': appMacrosSolvedCode },
  vaporMacros: { 'src/App.tsx': appVaporCode },
  vaporMacrosSolved: { 'src/App.tsx': appVaporMacrosSolvedCode}
}
</script>

<jsx-repl :files :apps prev="/tutorial/step-5/" next="/tutorial/step-7">

Vue JSX поддерживает отрисовку списков с помощью `map()`:

```tsx
<ul>
  {todos.map((todo) => {
    return <li key={todo.id}>{todo.text}</li>
  })}
</ul>
```

Этот привычный подход подходит для большинства небольших или простых списков. Для часто обновляемых списков или сценариев, чувствительных к производительности, используйте компонент списка, предусмотренный для каждого режима отрисовки.

## Virtual DOM {#virtual-dom}

Используйте `For` с Virtual DOM:

```tsx
import { For } from 'vue-jsx'

;<ul>
  <For in={todos}>{(todo) => <li key={todo.id}>{todo.text}</li>}</For>
</ul>
```

Слот получает текущий элемент и его индекс. Задайте возвращаемому корневому узлу стабильный `key`, так же как при использовании `map()`.

## Режим Vapor {#vapor-mode}

В режиме Vapor используйте `VaporFor`:

```tsx
import { VaporFor } from 'vue-jsx'

;<ul>
  <VaporFor in={todos}>
    {(todo, index) => (
      <li>
        {todo.text} по индексу {index.value}
      </li>
    )}
  </VaporFor>
</ul>
```

`VaporFor` управляет каждым элементом как независимым блоком. Его индекс — это shallow ref, поэтому в JavaScript его нужно читать через `index.value`. По умолчанию в качестве ключа используется сам элемент; укажите `getKey={(todo) => todo.id}`, если список может заменять элементы новыми объектами.

Сейчас список дел отображает только первый элемент. Замените этот временный код подходящим компонентом списка и выведите все элементы.

</jsx-repl>
