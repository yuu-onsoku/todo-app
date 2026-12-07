const API_URL = import.meta.env.VITE_API_URL

// TODO一覧を取得する（status: all / active / completed）
export async function fetchTodos(status = 'all') {
  const res = await fetch(`${API_URL}/api/todos?status=${status}`)
  if (!res.ok) throw new Error('TODOの取得に失敗しました')
  return res.json()
}