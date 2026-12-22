import { defineConfig } from 'vitepress'
import { createTwoslasher, transformerTwoslash } from './twoslash.ts'
import vueJsx from 'vue-jsx/volar'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: 'Vue JSX',
  description: 'Высокопроизводительный компилятор Vue JSX на базе Oxc',
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }]],
  base: '/vue-jsx-russian/',
  locales: {
    root: {
      label: 'Русский',
      lang: 'ru',
    },
    en: { label: 'English', link: 'https://vuejsx.dev/' },
  },

  vite: {
    build: {
      chunkSizeWarningLimit: 7000,
    },
  },

  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: '/logo.svg',
    nav: [
      { text: 'Главная', link: '/' },
      {
        text: 'Возможности',
        link: '/features/components',
        activeMatch: 'features',
      },
      { text: 'Блог', link: '/blog/', activeMatch: '/blog/' },
      { text: 'Практикум', link: '/tutorial/step-1', activeMatch: 'tutorial' },
      { text: 'Песочница', link: 'https://repl.vuejsx.dev/' },
    ],

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: 'Поиск',
            buttonAriaLabel: 'Поиск'
          },
          modal: {
            displayDetails: 'Показать подробный список',
            resetButtonTitle: 'Сбросить поиск',
            backButtonTitle: 'Закрыть поиск',
            noResultsText: 'Нет результатов',
            footer: {
              selectText: 'Выбрать',
              selectKeyAriaLabel: 'Enter',
              navigateText: 'Навигация',
              navigateUpKeyAriaLabel: 'Стрелка вверх',
              navigateDownKeyAriaLabel: 'Стрелка вниз',
              closeText: 'Закрыть',
              closeKeyAriaLabel: 'Esc'
            }
          }
        }
      }
    },

    outline: { label: 'Содержание страницы' },

    docFooter: {
      prev: 'Предыдущая страница',
      next: 'Следующая страница'
    },

    lastUpdated: {
      text: 'Обновлено'
    },

    notFound: {
      title: 'СТРАНИЦА НЕ НАЙДЕНА',
      quote:
        'Но если ты не изменишь направление и продолжишь искать, ты можешь оказаться там, куда направляешься.',
      linkLabel: 'перейти на главную',
      linkText: 'Отведи меня домой'
    },

    darkModeSwitchLabel: 'Оформление',
    lightModeSwitchTitle: 'Переключить на светлую тему',
    darkModeSwitchTitle: 'Переключить на тёмную тему',
    sidebarMenuLabel: 'Меню',
    returnToTopLabel: 'Вернуться к началу',
    langMenuLabel: 'Изменить язык',
    skipToContentLabel: 'Перейти к содержимому',

    sidebar: {
      '/blog/': [
        {
          text: 'Vue JSX 3.3',
          items: [
            {
              text: 'Virtual DOM',
              link: '/blog/vdom',
            },
            {
              text: 'Режим Vapor',
              link: '/blog/vapor',
            },
            {
              text: 'Вывод типов',
              link: '/blog/type-inference',
            },
          ],
        },
      ],
      '/': [
        {
          text: 'Введение',
          items: [
            {
              text: 'Начало работы',
              link: '/introduction/getting-started',
            },
            {
              text: 'Опции',
              link: '/introduction/options',
            },
            {
              text: 'Режим Vapor',
              link: '/introduction/interop',
            },
            {
              text: 'Миграция',
              link: '/introduction/migration',
            },
            {
              text: 'ESLint',
              link: '/introduction/eslint',
            },
          ],
        },
        {
          text: 'TypeScript',
          items: [
            {
              text: 'Конфигурация',
              link: '/typescript/configuration',
            },
            {
              text: 'Типы компонентов',
              link: '/typescript/component-types',
            },
            {
              text: 'Плагин Volar',
              link: '/typescript/volar',
            },
          ],
        },
        {
          text: 'Возможности',
          items: [
            {
              text: 'Компоненты',
              link: '/features/components',
            },
            {
              text: 'Директивы',
              link: '/features/directives',
            },
            {
              text: 'Макросы',
              link: '/features/macros',
            },
            {
              text: 'Пользовательские элементы',
              link: '/features/custom-elements',
            },
          ],
        },
      ],
      '/tutorial/': [
        {
          text: 'Базовый курс',
          items: [
            { text: '1. Первые шаги', link: '/tutorial/step-1/' },
            { text: '2. Введение в JSX', link: '/tutorial/step-2/' },
            { text: '3. Привязка атрибутов', link: '/tutorial/step-3/' },
            { text: '4. Привязка событий', link: '/tutorial/step-4/' },
            { text: '5. Отрисовка по условию', link: '/tutorial/step-5/' },
            { text: '6. Отрисовка списков', link: '/tutorial/step-6/' },
            { text: '7. Компоненты', link: '/tutorial/step-7/' },
            { text: '8. Пропсы', link: '/tutorial/step-8/' },
            { text: '9. Слоты', link: '/tutorial/step-9/' },
            { text: '10. Изолированные слоты', link: '/tutorial/step-10/' },
            { text: '11. Публикация состояния', link: '/tutorial/step-11/' },
          ],
        },
        {
          text: 'Продвинутый курс',
          items: [
            { text: '12. Двусторонняя привязка', link: '/tutorial/step-12/' },
            { text: '13. Динамический компонент', link: '/tutorial/step-13/' },
            { text: '14. HyperScript', link: '/tutorial/step-14/' },
            { text: '15. Пользовательские элементы', link: '/tutorial/step-15/' },
          ],
        },
        { text: 'Вы сделали это!', link: '/tutorial/step-done/' },
      ],
    },

    socialLinks: [
      { icon: 'discord', link: 'https://discord.gg/hMnyhpJH' },
      { icon: 'github', link: 'https://github.com/vuejs/vue-jsx' },
    ],
  },
  markdown: {
    languages: ['js', 'ts', 'tsx'],
    codeTransformers: [
      transformerTwoslash({
        twoslasher: createTwoslasher({
          compilerOptions: {
            jsx: 1,
            jsxImportSource: 'vue-jsx',
            baseUrl: undefined,
          },
          tsmCompilerOptions: {
            plugins: [vueJsx({ macros: true })],
          },
        }),
      }) as any,
    ],
    container: {
      infoLabel: 'ИНФОРМАЦИЯ',
      noteLabel: 'ПРИМЕЧАНИЕ',
      tipLabel: 'СОВЕТ',
      warningLabel: 'ПРЕДУПРЕЖДЕНИЕ',
      dangerLabel: 'ОПАСНОСТЬ',
      detailsLabel: 'ПОДРОБНОСТИ',
      importantLabel: 'ВАЖНО',
      cautionLabel: 'ОСТОРОЖНО',
    }
  },
})
