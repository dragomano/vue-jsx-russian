---
layout: home

hero:
  name: 'Vue JSX'
  text: 'Быстрый JSX с компиляцией'
  tagline: Поддерживает Virtual DOM и Vapor Mode
  actions:
    - theme: brand
      text: Начать
      link: /introduction/getting-started
    - theme: alt
      text: Практикум
      link: /tutorial/step-1

features:
  - icon: ⚡️
    title: Высокая производительность
    details: Переносит оптимизации компилятора Vue в JSX, чтобы код в рантайме работал эффективнее.
  - icon: 💨
    title: Режим Vapor
    details: Компилирует JSX в режиме Vapor с точечными реактивными обновлениями.
  - icon: 🦀
    title: Компилятор на Rust
    details: Работает на базе Oxc, в 30 раз быстрее Babel для Virtual DOM и в 50 раз быстрее для Vapor.
  - icon: 🦾
    title: Типобезопасность
    details: Нативная поддержка TypeScript 7.0 с автоматическим выводом типов пропсов, ref и дочерних элементов JSX-компонентов.
---

## Производительность компилятора {#compiler-benchmark}

<script setup>
import PerformanceChart from './.vitepress/theme/components/PerformanceChart.vue'
</script>

<ClientOnly>
  <PerformanceChart />
</ClientOnly>
