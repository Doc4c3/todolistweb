// Todo 列表 V3.0 —— DOM 层
// 只做三件事：抓节点、把用户操作翻译成数据层调用、把数据画成 DOM。
// 所有「改数据」的逻辑都在 src/todo.ts，这一层不含任何业务规则。

import {
  addTodo,
  clearCompleted,
  editTodo,
  filterTodos,
  nextId,
  parseId,
  removeTodo,
  toggleTodo,
  type Filter,
  type Todo
} from './todo';
import { loadTodos, saveTodos } from './storage';

function requireEl<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (el === null) throw new Error(`main.ts: 页面上找不到 ${selector}`);
  return el;
}

const list = requireEl<HTMLUListElement>('#todo-list');
const input = requireEl<HTMLInputElement>('#todo-input');
const addBtn = requireEl<HTMLButtonElement>('#add-btn');
const emptyTip = requireEl<HTMLParagraphElement>('#empty-tip');
const filterBtns = document.querySelectorAll<HTMLButtonElement>('.filter-btn');

let todos: Todo[] = loadTodos();
let filter: Filter = 'all';

// 统一出口：改数据 → 落盘 → 重渲染
function commit(next: Todo[]): void {
  todos = next;
  saveTodos(todos);
  render();
}

function handleAdd(): void {
  const text = input.value;
  if (text.trim() === '') {
    input.value = '';
    input.placeholder = '内容不能为空，请输入待办事项';
    input.focus();
    return;
  }
  commit(addTodo(todos, text, nextId()));
  input.value = '';
  input.focus();
}

function startEdit(item: HTMLLIElement, id: number): void {
  const todo = todos.find((t) => t.id === id);
  if (todo === undefined) return;

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.value = todo.text;
  editInput.className = 'edit-input';

  item.textContent = '';
  item.appendChild(editInput);
  editInput.focus();
  editInput.select();

  // 点击输入框不能冒泡到 ul，否则会触发委托里的切换分支
  editInput.addEventListener('click', (e) => e.stopPropagation());

  let settled = false; // blur 与 Enter 都会触发收尾，防止执行两次
  const finish = (save: boolean): void => {
    if (settled) return;
    settled = true;
    const text = editInput.value.trim();
    if (save && text !== '') {
      commit(editTodo(todos, id, text));
    } else {
      render(); // 取消或空文本：重渲染恢复原样
    }
  };

  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    else if (e.key === 'Escape') finish(false);
  });
  editInput.addEventListener('blur', () => finish(true));
}

function render(): void {
  const shown = filterTodos(todos, filter);
  list.innerHTML = '';

  for (const t of shown) {
    const li = document.createElement('li');
    li.dataset.id = String(t.id);
    if (t.completed) li.classList.add('done');

    const span = document.createElement('span');
    span.className = 'text';
    span.textContent = t.text; // 纯文本写入，杜绝 HTML 注入
    li.appendChild(span);

    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.dataset.action = 'edit';
    editBtn.textContent = '✎';
    li.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.className = 'del-btn';
    delBtn.dataset.action = 'delete';
    delBtn.textContent = '×';
    li.appendChild(delBtn);

    list.appendChild(li);
  }

  emptyTip.style.display = shown.length > 0 ? 'none' : '';
  if (shown.length === 0) {
    emptyTip.textContent = todos.length > 0 ? '当前筛选下没有任务' : '暂无待办事项';
  }
}

function setFilter(next: Filter): void {
  filter = next;
  filterBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.filter === next));
  render();
}

// 事件委托：列表内所有点击统一交给父容器 ul 处理
list.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return; // 文字节点等非常规目标
  const item = e.target.closest('li');
  if (!(item instanceof HTMLLIElement) || !list.contains(item)) return; // 列表空白处 / 别人的 li

  const id = parseId(item.dataset.id); // 字符串 → number，非法值直接为 null
  if (id === null) return;

  const delBtn = e.target.closest('[data-action="delete"]');
  if (delBtn !== null && item.contains(delBtn)) {
    commit(removeTodo(todos, id));
    return; // 删除后必须结束，否则会连带触发下面的切换分支
  }

  const editBtn = e.target.closest('[data-action="edit"]');
  if (editBtn !== null && item.contains(editBtn)) {
    startEdit(item, id);
    return;
  }

  commit(toggleTodo(todos, id));
});

addBtn.addEventListener('click', handleAdd);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleAdd();
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    if (f === 'all' || f === 'active' || f === 'done') setFilter(f);
  });
});

const clearBtn = document.querySelector<HTMLButtonElement>('#clear-done-btn');
clearBtn?.addEventListener('click', () => commit(clearCompleted(todos)));

render();
