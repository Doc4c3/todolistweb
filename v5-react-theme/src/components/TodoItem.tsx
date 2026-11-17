import { useRef, useState } from 'react';
import type { Todo } from '../todo';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onRemove: (id: number) => void;
  onEdit: (id: number, text: string) => void;
}

export function TodoItem({ todo, onToggle, onRemove, onEdit }: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);
  // Enter 与 blur 都会收尾，用 ref 保证只执行一次（沿用 W8 的 settled 思路）
  const settledRef = useRef(false);

  const beginEdit = (): void => {
    settledRef.current = false;
    setDraft(todo.text);
    setEditing(true);
  };

  const finishEdit = (save: boolean): void => {
    if (settledRef.current) return;
    settledRef.current = true;
    const next = draft.trim();
    if (save && next !== '') onEdit(todo.id, next);
    setEditing(false);
  };

  return (
    <li className={todo.completed ? 'todo-item done' : 'todo-item'}>
      {editing ? (
        <input
          className="edit-input"
          value={draft}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') finishEdit(true);
            else if (e.key === 'Escape') finishEdit(false);
          }}
          onBlur={() => finishEdit(true)}
        />
      ) : (
        <>
          <span className="text" onClick={() => onToggle(todo.id)}>
            {todo.text}
          </span>
          <button className="edit-btn" onClick={beginEdit} aria-label="编辑">
            ✎
          </button>
          <button className="del-btn" onClick={() => onRemove(todo.id)} aria-label="删除">
            ×
          </button>
        </>
      )}
    </li>
  );
}
