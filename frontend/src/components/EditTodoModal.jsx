import { useEffect, useRef, useState } from 'react'
import { updateTodo } from '../api'
import { formatDateTime } from '../utils/date'

export default function EditTodoModal({ todo, onClose, onSaved }) {
  const dialogRef = useRef(null)
  const [content, setContent] = useState(todo.content)
  const [dueDate, setDueDate] = useState(todo.dueDate)
  const [isCompleted, setIsCompleted] = useState(todo.isCompleted)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // 表示されたらダイアログを開く
  useEffect(() => {
    dialogRef.current.showModal()
  }, [])

  function close() {
    dialogRef.current.close() // 閉じると onClose が呼ばれる
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const trimmed = content.trim()
    if (!trimmed || trimmed.length > 100) {
      setError('内容は1〜100文字で入力してください。')
      return
    }
    if (!dueDate) {
      setError('予定日を入力してください。')
      return
    }

    setSaving(true)
    try {
      await updateTodo(todo.id, { content: trimmed, isCompleted, dueDate })
      onSaved()
      close()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="edit-modal-title"
      className="m-auto w-full max-w-lg p-0 rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant backdrop:bg-black/40"
    >
      <form onSubmit={handleSubmit} noValidate>
        {/* ヘッダー */}
        <header className="flex items-start justify-between gap-gutter-md px-gutter-lg py-gutter-md border-b border-light-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="edit-modal-title" className="font-headline text-title-md">
              TODOを編集
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              内容・完了状態・予定日を変更して保存できます。
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="閉じる"
            className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 20 }}
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </header>

        <div className="px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md">
          {/* 内容 */}
          <label className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm">
                内容（全角100文字まで）
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {content.length} / 100
              </span>
            </div>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={100}
              className="w-full px-gutter-md py-gutter-sm font-body text-body-md rounded-sm border border-light-outline-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none resize-none"
            />
          </label>

          {/* 予定日・ステータス */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm">予定日</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums rounded-sm border border-light-outline-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm">ステータス</span>
              <label className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border border-light-outline-variant rounded-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCompleted}
                  onChange={(e) => setIsCompleted(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-light-outline text-light-primary focus:ring-light-primary cursor-pointer"
                />
                <span className="font-label text-label-lg">
                  {isCompleted ? '完了' : '完了にする'}
                </span>
              </label>
            </div>
          </div>

          {/* 作成日時・更新日時（読み取り専用） */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-sm px-gutter-md py-gutter-sm grid grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                作成日時（自動付与）
              </span>
              <span className="font-mono text-mono-sm tabular-nums">
                {formatDateTime(todo.createdAt)}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                更新日時（自動更新）
              </span>
              <span className="font-mono text-mono-sm tabular-nums">
                {formatDateTime(todo.updatedAt)}
              </span>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="font-body text-body-sm text-light-error whitespace-pre-line"
            >
              {error}
            </p>
          )}
        </div>

        {/* フッター */}
        <footer className="flex items-center justify-end gap-gutter-sm px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant">
          <button
            type="button"
            onClick={close}
            className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest rounded-sm border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
          >
            <span className="font-label text-label-lg">キャンセル</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded-sm border border-light-primary hover:bg-light-primary-container disabled:opacity-50 cursor-pointer"
          >
            <span className="font-label text-label-lg">
              {saving ? '保存中…' : '保存する'}
            </span>
          </button>
        </footer>
      </form>
    </dialog>
  )
}
