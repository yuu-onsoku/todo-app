import { useEffect, useState } from 'react'
import { fetchTodos, updateTodo } from './api'
import EditTodoModal from './components/EditTodoModal'
import FilterTabs from './components/FilterTabs'
import TodoItem from './components/TodoItem'
import { formatDate, todayString } from './utils/date'
import AddTodoForm from './components/AddTodoForm'
import DeleteTodoModal from './components/DeleteTodoModal'

const SUMMARY_LABEL = { all: '全件', active: '未完了', completed: '完了済み' }

function App() {
  const [allTodos, setAllTodos] = useState([]) // 件数を数えるための全件
  const [todos, setTodos] = useState([]) // 画面に表示する絞り込み後の一覧
  const [filter, setFilter] = useState('all') // 選んでいるタブ
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0) // 変わると一覧を取り直す合図
  const [editingTodo, setEditingTodo] = useState(null) // 編集中のTODO（nullなら閉じている）
  const [deletingTodo, setDeletingTodo] = useState(null) // 削除確認中のTODO

  // タブ（filter）が変わるたびにAPIから取り直す
  useEffect(() => {
    async function load() {
      try {
        const [all, filtered] = await Promise.all([
          fetchTodos('all'),
          fetchTodos(filter),
        ])
        setAllTodos(all)
        setTodos(filtered)
        setError('')
      } catch (e) {
        setError(e.message)
      }
    }
    load()
  }, [filter, reloadKey])

  const counts = {
    all: allTodos.length,
    active: allTodos.filter((t) => !t.isCompleted).length,
    completed: allTodos.filter((t) => t.isCompleted).length,
  }
  const today = todayString()
  // チェックボックスで完了/未完了を切り替える
  async function handleToggle(todo) {
    try {
      await updateTodo(todo.id, {
        content: todo.content,
        isCompleted: !todo.isCompleted,
        dueDate: todo.dueDate,
      })
      setReloadKey((k) => k + 1)
    } catch (e) {
      setError(e.message)
    }
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
      {/* ヘッダー */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-4xl w-full mx-auto px-page-margin py-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-baseline gap-gutter-md">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg">
              TODO一覧
            </h1>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              TaskNote
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm text-light-on-surface-variant">
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 18 }}
              aria-hidden="true"
            >
              today
            </span>
            <span className="font-mono text-mono-sm tabular-nums">
              {formatDate(today)}
            </span>
          </div>
        </div>
      </header>

      {/* ツールバー：登録フォーム + 絞り込み */}
      <div className="sticky top-0 z-20 bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-4xl w-full mx-auto px-page-margin py-gutter-md flex flex-col gap-gutter-md">
          <AddTodoForm onAdded={() => setReloadKey((k) => k + 1)} />
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <FilterTabs filter={filter} counts={counts} onChange={setFilter} />
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {SUMMARY_LABEL[filter]} {todos.length} 件を表示中
            </p>
          </div>
        </div>
      </div>

      {/* 一覧 */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-page-margin py-gutter-lg">
        {error && (
          <p
            role="alert"
            className="mb-gutter-md px-gutter-md py-gutter-sm rounded-sm bg-light-error-container text-light-on-error-container font-body text-body-sm"
          >
            {error}
          </p>
        )}

        {todos.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-section text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-light-on-surface-variant"
              style={{ fontSize: 32 }}
              aria-hidden="true"
            >
              task_alt
            </span>
            <p className="font-headline text-title-md">
              該当するTODOはありません
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              新しいTODOを登録するか、絞り込み条件を切り替えてください。
            </p>
          </div>
        ) : (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm divide-y divide-light-outline-variant">
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                today={today}
                onToggle={handleToggle}
                onEdit={setEditingTodo}
                onDelete={setDeletingTodo}
              />
            ))}
          </div>
        )}
      </main>
      {editingTodo && (
        <EditTodoModal
          key={editingTodo.id}
          todo={editingTodo}
          onClose={() => setEditingTodo(null)}
          onSaved={reload}
        />
      )}
      {deletingTodo && (
        <DeleteTodoModal
          key={deletingTodo.id}
          todo={deletingTodo}
          onClose={() => setDeletingTodo(null)}
          onDeleted={reload}
        />
      )}
    </div>
  )
}

export default App
