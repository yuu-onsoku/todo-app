import { useEffect, useRef, useState } from 'react'
import { deleteTodo } from '../api'

export default function DeleteTodoModal({ todo, onClose, onDeleted }) {
  const dialogRef = useRef(null)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    dialogRef.current.showModal()
  }, [])

  function close() {
    dialogRef.current.close()
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteTodo(todo.id)
      onDeleted()
      close()
    } catch (err) {
      setError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      role="alertdialog"
      aria-labelledby="delete-modal-title"
      className="m-auto w-full max-w-md p-0 rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant backdrop:bg-black/40"
    >
      <header className="px-gutter-lg py-gutter-md border-b border-light-outline-variant">
        <h2 id="delete-modal-title" className="font-headline text-title-md">
          このTODOを完全に削除しますか？
        </h2>
      </header>

      <div className="px-gutter-lg py-gutter-md flex flex-col gap-gutter-sm">
        <p className="font-body text-body-md break-words bg-light-surface-container-low border border-light-outline-variant rounded-sm px-gutter-md py-gutter-sm">
          {todo.content}
        </p>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          データベースから完全に削除されます。この操作は取り消せません。
        </p>
        {error && (
          <p role="alert" className="font-body text-body-sm text-light-error">
            {error}
          </p>
        )}
      </div>

      <footer className="flex items-center justify-end gap-gutter-sm px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant">
        <button
          type="button"
          onClick={close}
          className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest rounded-sm border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
        >
          <span className="font-label text-label-lg">キャンセル</span>
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="px-gutter-md py-gutter-sm bg-light-error text-light-on-error rounded-sm border border-light-error hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          <span className="font-label text-label-lg">
            {deleting ? '削除中…' : '完全に削除する'}
          </span>
        </button>
      </footer>
    </dialog>
  )
}
