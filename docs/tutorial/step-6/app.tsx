import { defineComponent, ref } from 'vue'
import { For } from 'vue-jsx'

interface Todo {
  id: number
  text: string
}

export default defineComponent(() => {
  let id = 0
  const newTodo = ref('')
  const todos = ref<Todo[]>([
    { id: id++, text: 'Изучить HTML' },
    { id: id++, text: 'Изучить JavaScript' },
    { id: id++, text: 'Изучить Vue' },
  ])
  function addTodo() {
    todos.value.push({
      id: id++,
      text: newTodo.value,
    })
    newTodo.value = ''
  }
  function removeTodo(todo: Todo) {
    todos.value = todos.value.filter((t) => t !== todo)
  }
  return () => (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          addTodo()
        }}
      >
        <input
          value={newTodo.value}
          onInput={(e) => (newTodo.value = e.currentTarget.value)}
          required
          placeholder="название пункта"
        />
        <button>Добавить пункт</button>
      </form>
      <ul>
        {(() => {
          const todo = todos.value[0]
          return (
            <li key={todo.id}>
              {todo.text}
              <button onClick={() => removeTodo(todo)}>X</button>
            </li>
          )
        })()}
      </ul>
    </>
  )
})
