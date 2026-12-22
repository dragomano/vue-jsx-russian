---
aside: false
prev: false
next: false
---

# Пользовательские элементы {#custom-elements}

<script setup>
import appCode from './app.tsx?raw'
import appSolvedCode from './app-solved.tsx?raw'
import appVaporCode from './app-vapor.tsx?raw'
import appVaporSolvedCode from './app-vapor-solved.tsx?raw'
import { getDefaultFiles } from '../template'
import { ref } from 'vue'

const files = ref(getDefaultFiles())
const apps = {
  app: { 'src/App.tsx': appCode },
  solved: { 'src/App.tsx': appSolvedCode },
  vapor: { 'src/App.tsx': appVaporCode },
  vaporSolved: { 'src/App.tsx': appVaporSolvedCode },
}
</script>

<jsx-repl :files :apps prev="/tutorial/step-14/" next="/tutorial/step-done/">

Пользовательский элемент — это компонент, поддерживаемый самим браузером, со своим именем тега. Vue JSX автоматически распознаёт теги в нижнем регистре, содержащие дефис, поэтому для элемента вроде `<tutorial-user-card>` не нужна никакая настройка компилятора.

## Определение элемента {#define-the-element}

Для компонента Virtual DOM используйте `defineCustomElement`:

```tsx
const UserCardElement = defineCustomElement(
  (props: { name: string }) => () => <strong>{props.name}</strong>,
  { props: { name: String } },
)
```

В режиме Vapor используйте `defineVaporCustomElement` и возвращайте JSX напрямую:

```tsx
const UserCardElement = defineVaporCustomElement(
  (props: { name: string }) => <strong>{props.name}</strong>,
  { props: { name: String } },
)
```

Опция `props` в рантайме делает `name` отслеживаемым атрибутом пользовательского элемента. Аннотация TypeScript обеспечивает статическую проверку типов внутри функции `setup`.

## Регистрация тега {#register-the-tag}

Браузер должен знать, какой конструктор соответствует тегу. Зарегистрируйте его один раз через `customElements.define()`:

```ts
if (!customElements.get('tutorial-user-card')) {
  customElements.define('tutorial-user-card', UserCardElement)
}
```

Такая проверка предотвращает ошибки повторной регистрации во время разработки и горячих обновлений.

## Передача содержимого в именованный слот {#pass-named-slot-content}

Содержимое передаётся в нативный именованный слот стандартным атрибутом `slot`:

```tsx
<tutorial-user-card name="Ada Lovelace">
  <span slot="avatar">AL</span>
</tutorial-user-card>
```

Внутри пользовательского элемента `<slot name="avatar">` отображает это содержимое. Пользовательские элементы Vue по умолчанию используют Shadow DOM, поэтому в примере стили компонента передаются через опцию `styles`.

Теперь зарегистрируйте `UserCardElement` как `<tutorial-user-card>`. Затем переключитесь между Virtual DOM и режимом Vapor и убедитесь, что элемент ведёт себя одинаково в обоих режимах.

</jsx-repl>
