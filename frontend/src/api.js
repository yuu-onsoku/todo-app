const API_URL = import.meta.env.VITE_API_URL

// TODO一覧を取得する（status: all / active / completed）
export async function fetchTodos(status = 'all') {
  const res = await fetch(`${API_URL}/api/todos?status=${status}`)
  if (!res.ok) throw new Error('TODOの取得に失敗しました')
  return res.json()
}
// TODOを登録する
export async function createTodo(todo) {
  const res = await fetch(`${API_URL}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(todo),
  })
  if (!res.ok)
    throw new Error(await getErrorMessage(res, 'TODOの登録に失敗しました'))
  return res.json()
}

// TODOを更新する
export async function updateTodo(id, todo) {
  const res = await fetch(`${API_URL}/api/todos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(todo),
  })
  if (!res.ok)
    throw new Error(await getErrorMessage(res, 'TODOの更新に失敗しました'))
  return res.json()
}

// TODOを削除する（物理削除）
export async function deleteTodo(id) {
  const res = await fetch(`${API_URL}/api/todos/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('TODOの削除に失敗しました')
}

// APIから返ってきたエラーメッセージを取り出す
async function getErrorMessage(res, fallback) {
  try {
    const data = await res.json()
    if (data.errors) return Object.values(data.errors).flat().join('\n')
  } catch {
    // 中身がJSONでなければ、用意した文言を使う
  }
  return fallback
}
