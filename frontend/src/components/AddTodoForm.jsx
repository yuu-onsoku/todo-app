import { useState } from 'react'
import { createTodo } from '../api'
import { todayString } from '../utils/date'

export default function AddTodoForm({ onAdded }) {
  const [content, setContent] = useState('')
  const [dueDate, setDueDate] = useState(todayString())
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false) // 送信中は二重送信を防ぐ

  async function handleSubmit(e) {
    e.preventDefault() // ページの再読み込みを止める

    const trimmed = content.trim()
    if (!trimmed || trimmed.length > 100) {
      setError('TODOの内容を入力してください（全角100文字以内）。')
      return
    }
    if (!dueDate) {
      setError('予定日を入力してください。')
      return
    }

    setSubmitting(true)
    try {
      await createTodo({ content: trimmed, isCompleted: false, dueDate })
      setContent('')
      setError('')
      onAdded() // 一覧を取り直してもらう
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-gutter-md flex flex-col gap-gutter-sm"
    >
      <div className="flex flex-col md:flex-row items-stretch md:items-end gap-gutter-md">
        {/* 内容 */}
        <label className="flex-1 flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm">
              新しいTODOを追加（全角100文字まで）
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {content.length} / 100
            </span>
          </div>
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={100}
            placeholder="例：牛乳を買う"
            className="w-full px-gutter-md py-gutter-sm bg-light-surface-container-lowest font-body text-body-md rounded-sm border border-light-outline-variant placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </label>

        {/* 予定日 */}
        <label className="w-full md:w-48 flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm">予定日</span>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-gutter-sm py-gutter-sm bg-light-surface-container-lowest font-mono text-mono-sm tabular-nums rounded-sm border border-light-outline-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </label>

        {/* 追加ボタン */}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded-sm border border-light-primary hover:bg-light-primary-container disabled:opacity-50 cursor-pointer shrink-0"
        >
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 18 }}
            aria-hidden="true"
          >
            add
          </span>
          <span className="font-label text-label-lg">
            {submitting ? '追加中…' : '追加する'}
          </span>
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="font-body text-body-sm text-light-error whitespace-pre-line"
        >
          {error}
        </p>
      )}
    </form>
  )
}
