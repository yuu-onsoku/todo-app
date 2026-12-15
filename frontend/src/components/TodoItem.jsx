import { formatDate, formatDateTime } from '../utils/date'

// 状態バッジ：完了 / 期限超過 / 本日期限 / 未完了
function StatusBadge({ todo, today }) {
  let label = '未完了'
  let style =
    'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'

  if (todo.isCompleted) {
    label = '完了'
    style = 'bg-success-container text-on-success-container'
  } else if (todo.dueDate < today) {
    label = '期限超過'
    style = 'bg-light-error-container text-light-on-error-container'
  } else if (todo.dueDate === today) {
    label = '本日期限'
    style = 'bg-light-secondary-container text-light-on-secondary-container'
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-sm font-label text-label-sm ${style}`}
    >
      {label}
    </span>
  )
}

export default function TodoItem({ todo, today, onToggle, onEdit, onDelete }) {
  const textStyle = todo.isCompleted
    ? 'line-through text-light-on-surface-variant'
    : 'text-light-on-surface'

  return (
    <article className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors">
      <div className="flex items-center gap-gutter-md flex-1 min-w-0">
        {/* 完了の切り替えは #5 で動くようにする */}
        <input
          type="checkbox"
          checked={todo.isCompleted}
          onChange={() => onToggle(todo)}
          aria-label={`${todo.content}を${todo.isCompleted ? '未完了に戻す' : '完了にする'}`}
          className="w-5 h-5 rounded-sm border-light-outline text-light-primary focus:ring-light-primary cursor-pointer shrink-0"
        />
        <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <StatusBadge todo={todo} today={today} />
            <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 14 }}
                aria-hidden="true"
              >
                event
              </span>
              予定日 {formatDate(todo.dueDate)}
            </span>
          </div>
          <p className={`font-body text-body-md break-words ${textStyle}`}>
            {todo.content}
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            <span>作成 {formatDateTime(todo.createdAt)}</span>
            <span>更新 {formatDateTime(todo.updatedAt)}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-gutter-xs shrink-0">
        <button
          type="button"
          onClick={() => onEdit(todo)}
          aria-label="編集する"
          className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container cursor-pointer"
        >
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 20 }}
            aria-hidden="true"
          >
            edit
          </span>
        </button>
        <button
          type="button"
          onClick={() => onDelete(todo)}
          aria-label="削除する"
          className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container cursor-pointer"
        >
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 20 }}
            aria-hidden="true"
          >
            delete
          </span>
        </button>
      </div>
    </article>
  )
}
