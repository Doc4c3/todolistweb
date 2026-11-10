// 靶子代码：模板给出的「假 React」原样保存，仅作审查取证用（不参与构建）
// 三处范式问题：① 直接 push 原 state 数组 ② innerHTML 手动操作 DOM ③ map 里改对象且 setTodos 传同引用
import { useState } from 'react';

export function TodoApp() {
  const [todos, setTodos] = useState<{ id: number; text: string; completed: boolean }[]>([]);
  const [text, setText] = useState('');
  let listRef: { id: number; text: string; completed: boolean }[] = [];

  function handleAdd() {
    if (text.trim() === '') return;
    const newTodo = { id: Date.now(), text, completed: false };
    listRef = todos;
    listRef.push(newTodo);
    setTodos(listRef);
    const listEl = document.getElementById('todo-list');
    if (listEl) {
      listEl.innerHTML += `<li>${newTodo.text}</li>`;
    }
    setText('');
  }

  function handleToggle(id: number) {
    todos.map((t) => {
      if (t.id === id) {
        t.completed = !t.completed;
      }
    });
    setTodos(todos);
  }

  return (
    <div>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={handleAdd}>添加</button>
      <ul id="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} onClick={() => handleToggle(todo.id)}>
            {todo.text} {todo.completed ? '✔' : ''}
          </li>
        ))}
      </ul>
    </div>
  );
}
