import type { Todo } from '../todo';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  /** 数据向下传：只负责渲染，不持有也不修改数据 */
  todos: readonly Todo[];
  onToggle: (id: number) => void;
  onRemove: (id: number) => void;
  onEdit: (id: number, text: string) => void;
}

export function TodoList({ todos, onToggle, onRemove, onEdit }: TodoListProps) {
  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onRemove={onRemove}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}
