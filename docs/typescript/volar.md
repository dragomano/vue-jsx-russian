# Плагин Volar {#volar-plugin}

Директивы и макросы — это преобразования на этапе компиляции: ваш код работает без каких-либо редакторных инструментов. Плагин `vue-jsx/volar` необязателен — ставьте его только тогда, когда хотите, чтобы этот синтаксис понимали редактор и проверка типов из командной строки.

Плагин добавляет поддержку типов для:

- **Директив** и **`ref`** — смотрите [Директивы](../features/directives), какие директивы покрывает плагин.
- **Макросов** — `defineModel`, `defineSlots`, `defineExpose` и `defineStyle`. По умолчанию выключены; включите опцией `macros`, смотрите [Макросы](../features/macros).

Один и тот же модуль обслуживает два сценария. Выберите тот, который соответствует расположению ваших TSX-файлов.

## Файлы TSX: TS Macro {#tsx-files-ts-macro}

Для `.tsx` файлов установите [TS Macro](https://marketplace.visualstudio.com/items?itemName=zhiyuanzmj.vscode-ts-macro) и создайте `ts-macro.config.ts`:

```ts [ts-macro.config.ts]
import vueJsx from 'vue-jsx/volar'

export default {
  plugins: [vueJsx()],
}
```

Когда макросы включены в плагине Vite, включите преобразование макросов и здесь, а опции держите согласованными с конфигурацией Vite. Смотрите [Макросы](../features/macros):

```ts [ts-macro.config.ts]
import vueJsx from 'vue-jsx/volar'

export default {
  plugins: [vueJsx({ macros: true })],
}
```

### Проверка типов из командной строки {#command-line-type-checking}

Установите `@ts-macro/tsc` и используйте `tsmc` вместо `tsc`:

```bash
pnpm add -D @ts-macro/tsc
```

```json [package.json]
{
  "scripts": {
    "typecheck": "tsmc --noEmit"
  }
}
```

`tsmc` читает тот же `ts-macro.config.ts`, поэтому дополнительная настройка не нужна.

## Файлы SFC: Vue Language Tools {#sfc-files-vue-language-tools}

`.vue` файлы обслуживает Vue Language Tools — официальное расширение Vue и `vue-tsc`, — а не TS Macro. Зарегистрируйте тот же модуль как плагин Vue Language Tools в `tsconfig.json`:

```json [tsconfig.json]
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "vue-jsx"
  },
  "vueCompilerOptions": {
    "plugins": ["vue-jsx/volar"]
  }
}
```

Плагин работает в каждом блоке `<script>`, где используется TSX, поэтому покрываются и `<script setup lang="tsx">`, и `<script lang="tsx">`. Проверка типов из командной строки использует уже имеющийся у вас `vue-tsc` — плагин работает и в редакторе, и под `vue-tsc`:

```json [package.json]
{
  "scripts": {
    "typecheck": "vue-tsc --noEmit"
  }
}
```

::: tip
Проверить типы в проекте с SFC через `tsmc` не получится: TS Macro не разбирает `.vue` файлы. Оставьте `tsmc` для `.tsx` файлов, а для SFC используйте `vue-tsc`.
:::

## Опции {#options}

Поддержка директив включена всегда. `ref` и `macros` — это переключатели, и оба сценария выглядят одинаково: как аргумент фабрики в `ts-macro.config.ts` или как `vueCompilerOptions['vue-jsx']` в `tsconfig.json`:

```json [tsconfig.json]
{
  "vueCompilerOptions": {
    "plugins": ["vue-jsx/volar"],
    "vue-jsx": {
      "macros": true
    }
  }
}
```

|    Опция    |     Значение по умолчанию     | Описание                                                          |
| :----------: | :---------------------------: | ----------------------------------------------------------------- |
| `directives` |       всегда включена        | Поддержка типов для `v-if`, `v-for`, `v-slot` и `v-model`.       |
|    `ref`     |           `true`             | Значение `false` отключает поддержку, объект настраивает псевдоним. |
|   `macros`   |           `false`            | Значение `true` или объект опций включает синтаксис макросов.      |

::: warning
Включение макросов здесь влияет только на проверку типов. Преобразование, благодаря которому они работают во время выполнения, настраивается в плагине Vite — держите обе настройки в согласии, как описано в [Макросах](../features/macros).
:::

## Связанные страницы {#related-pages}

- [Директивы](../features/directives) — во что компилируется каждая директива и какие из них типизирует плагин.
- [Макросы](../features/macros) — как включить преобразование макросов в плагине Vite.
- [Расширение типов JSX](./configuration#extending-the-jsx-types) — расширение пространства имён JSX, относительно которого разрешается сгенерированный плагином код.
