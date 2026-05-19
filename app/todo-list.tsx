'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

type Todo = {
  id: string
  user_id: string
  title: string
  is_completed: boolean
  created_at: string
}

export default function TodoList({ initialTodos, userId }: { initialTodos: Todo[]; userId: string }) {
  const supabase = createClient()
  const [todos, setTodos] = useState<Todo[]>(initialTodos)
  const [newTitle, setNewTitle] = useState('')
  const [adding, setAdding] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function addTodo(e: React.FormEvent) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return

    setAdding(true)
    const { data, error } = await supabase
      .from('todos')
      .insert({ title, user_id: userId })
      .select()
      .single()

    if (!error && data) {
      setTodos([data, ...todos])
      setNewTitle('')
      inputRef.current?.focus()
    }
    setAdding(false)
  }

  async function toggleTodo(todo: Todo) {
    setTogglingId(todo.id)
    const { error } = await supabase
      .from('todos')
      .update({ is_completed: !todo.is_completed })
      .eq('id', todo.id)

    if (!error) {
      setTodos(todos.map((t) =>
        t.id === todo.id ? { ...t, is_completed: !t.is_completed } : t
      ))
    }
    setTogglingId(null)
  }

  async function deleteTodo(id: string) {
    setDeletingId(id)
    const { error } = await supabase.from('todos').delete().eq('id', id)

    if (!error) {
      setTodos(todos.filter((t) => t.id !== id))
    }
    setDeletingId(null)
  }

  const remaining = todos.filter((t) => !t.is_completed).length

  return (
    <div className="space-y-6">
      {/* 入力フォーム */}
      <form onSubmit={addTodo} className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="新しい TODO を入力..."
          disabled={adding}
          className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={adding || !newTitle.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 rounded-lg transition whitespace-nowrap"
        >
          {adding ? '追加中...' : '追加'}
        </button>
      </form>

      {/* TODO 件数サマリー */}
      {todos.length > 0 && (
        <p className="text-sm text-zinc-500">
          {remaining > 0 ? (
            <><span className="text-zinc-300 font-medium">{remaining}</span> 件の未完了タスク</>
          ) : (
            <span className="text-emerald-400 font-medium">すべて完了!</span>
          )}
        </p>
      )}

      {/* TODO リスト */}
      {todos.length === 0 ? (
        <div className="text-center py-16 text-zinc-600">
          <p className="text-4xl mb-3">📝</p>
          <p>TODO がまだありません</p>
          <p className="text-sm mt-1">上の入力欄から追加してみましょう</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="flex items-center gap-3 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 group transition hover:border-zinc-600"
            >
              {/* チェックボックス */}
              <button
                onClick={() => toggleTodo(todo)}
                disabled={togglingId === todo.id}
                aria-label={todo.is_completed ? '未完了にする' : '完了にする'}
                className="flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition disabled:opacity-50"
                style={{
                  borderColor: todo.is_completed ? '#6366f1' : '#52525b',
                  backgroundColor: todo.is_completed ? '#6366f1' : 'transparent',
                }}
              >
                {todo.is_completed && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                    <path
                      d="M2 6l3 3 5-5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>

              {/* タイトル */}
              <span
                className={`flex-1 text-sm leading-relaxed transition-colors ${
                  todo.is_completed
                    ? 'line-through text-zinc-500'
                    : 'text-zinc-100'
                }`}
              >
                {todo.title}
              </span>

              {/* 削除ボタン */}
              <button
                onClick={() => deleteTodo(todo.id)}
                disabled={deletingId === todo.id}
                aria-label="削除"
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100 text-zinc-600 hover:text-red-400 transition disabled:opacity-30 p-1 rounded"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
                  <path
                    d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9a1 1 0 001 1h6a1 1 0 001-1l1-9"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
