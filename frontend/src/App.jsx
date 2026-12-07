import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL

function App() {
  const [todos, setTodos] = useState([])

  useEffect(() => {
    fetch(`${API_URL}/api/todos`)
      .then((res) => res.json())
      .then((data) => setTodos(data))
  }, [])

  return (
    <div>
      <h1>TaskNote</h1>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            {todo.content}（予定日：{todo.dueDate}）
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App