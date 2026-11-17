import { useEffect, useMemo, useState } from 'react';
import {
  addTodo,
  clearCompleted,
  editTodo,
  filterTodos,
  nextId,
  removeTodo,
  toggleTodo,
  type Filter,
  type Todo
} from '../todo';
import { loadTodos, saveTodos } from '../storage';
import { useTheme } from '../context/ThemeContext';
import { TodoForm } from './TodoForm';
import { TodoList } from './TodoList';
import { ThemeToggle } from './ThemeToggle';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'done', label: '已完成' }
];

export function TodoApp() {
  // 惰性初始化：loadTodos 只在首次渲染执行一次，之后每次渲染不会再读 localStorage
  const [todos, setTodos] = useState<Todo[]>(loadTodos);
  const [filter, setFilter] = useState<Filter>('all');
  const { theme } = useTheme();

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  // 开发环境把 state 暴露到 window，供「页面呈现」与「State 数据」逐项核对
  useEffect(() => {
    if (import.meta.env.DEV) window.__todos = () => todos;
  }, [todos]);

  const shown = useMemo(() => filterTodos(todos, filter), [todos, filter]);

  const handleAdd = (text: string): void => {
    setTodos((prev) => addTodo(prev, text, nextId()));
  };
  const handleToggle = (id: number): void => {
    setTodos((prev) => toggleTodo(prev, id));
  };
  const handleRemove = (id: number): void => {
    setTodos((prev) => removeTodo(prev, id));
  };
  const handleEdit = (id: number, text: string): void => {
    setTodos((prev) => editTodo(prev, id, text));
  };
  const handleClearDone = (): void => {
    setTodos((prev) => clearCompleted(prev));
  };

  return (
    <div className={theme === 'dark' ? 'todo-app theme-dark' : 'todo-app'}>
      <h1>
        Todo 列表 <small>V5.1 主题 + 持久化</small>
      </h1>
      <ThemeToggle />
      <TodoForm onAdd={handleAdd} />
      <div className="filter-row">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            className={filter === f.value ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
        <button className="clear-done-btn" onClick={handleClearDone}>
          清除已完成
        </button>
      </div>
      <TodoList todos={shown} onToggle={handleToggle} onRemove={handleRemove} onEdit={handleEdit} />
      {shown.length === 0 && (
        <p className="empty-tip">{todos.length > 0 ? '当前筛选下没有任务' : '暂无待办事项'}</p>
      )}
    </div>
  );
}
