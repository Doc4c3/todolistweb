// AI 修复后的版本（用于审查比对；临时拷进 src 跑过一次行为验证，见日志任务 3③）
// 三处修复：① 展开生成新数组 ② 删掉 innerHTML，全部由 JSX 渲染 ③ map 展开对象并返回新数组
import { useState } from 'react';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState('');

  function handleAdd() {
    const trimmed = text.trim();
    if (trimmed === '') return;
    setTodos((prev) => [...prev, { id: Date.now(), text: trimmed, completed: false }]);
    setText('');
  }

  function handleToggle(id: number) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  // 靶子代码没有删除功能，补齐后「增删改查」的业务规则才完整
  function handleRemove(id: number) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="todo-app">
      <div className="input-row">
        <input
          className="todo-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="输入待办事项"
        />
        <button className="add-btn" onClick={handleAdd}>
          添加
        </button>
      </div>
      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={todo.completed ? 'todo-item done' : 'todo-item'}>
            <span className="text" onClick={() => handleToggle(todo.id)}>
              {todo.text} {todo.completed ? '✔' : ''}
            </span>
            <button className="del-btn" onClick={() => handleRemove(todo.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
