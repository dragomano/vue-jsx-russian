---
aside: false
prev: false
next: false
---

# Первые шаги {#getting-started}

<script setup>
import appCode from './app.tsx?raw'
import appSolvedCode from './app-solved.tsx?raw'
import appVaporCode from './app-vapor.tsx?raw'
import appVaporSolvedCode from './app-vapor-solved.tsx?raw'
import { getDefaultFiles } from '../template'
import { ref } from 'vue'

const files = ref(getDefaultFiles())
const apps  = {
  app: { 'src/App.tsx': appCode },
  solved: { 'src/App.tsx': appSolvedCode },
  vapor: { 'src/App.tsx': appVaporCode },
  vaporSolved: { 'src/App.tsx': appVaporSolvedCode }
}
</script>

<jsx-repl :files :apps next="/tutorial/step-2/">

Добро пожаловать в учебник по Vue JSX!

Цель этого учебника — быстро дать вам почувствовать, как работать с Vue JSX, прямо в браузере.

## Что такое Vue JSX?

Vue JSX — это компилятор Vue JSX, написанный на Rust и работающий на базе Oxc. По умолчанию он генерирует код для Virtual DOM; переключатель Vapor выше позволяет попробовать опциональный вывод в режиме Vapor.

## Как пользоваться этим учебником

Вы можете редактировать приведённый ниже код и сразу видеть обновлённый результат. На каждом шаге будет представлена ключевая возможность Vue JSX, а вам нужно будет завершить код, чтобы демонстрация заработала. Если вы столкнётесь с трудностями, у вас будет кнопка «Решить», которая покажет рабочий вариант кода.

</jsx-repl>
