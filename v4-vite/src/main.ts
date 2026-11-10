import './style.css';

// Todo 列表 V4.0 —— DOM 层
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
const clearBtn = document.querySelector<HTMLButtonElement>('#clear-done-btn');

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

function finishEdit(editInput: HTMLInputElement, id: number, save: boolean): void {
  const text = editInput.value.trim();
  if (save && text !== '') {
    commit(editTodo(todos, id, text));
  } else {
    render(); // 取消或空文本：重渲染恢复原样
  }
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
    finishEdit(editInput, id, save);
  };

  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    else if (e.key === 'Escape') finish(false);
  });
  editInput.addEventListener('blur', () => finish(true));
}

function makeIconButton(className: string, action: string, icon: string): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.className = className;
  btn.dataset.action = action;
  btn.textContent = icon;
  return btn;
}

function createTodoItem(todo: Todo): HTMLLIElement {
  const li = document.createElement('li');
  li.dataset.id = String(todo.id);
  if (todo.completed) li.classList.add('done');

  const text = document.createElement('span');
  text.className = 'text';
  text.textContent = todo.text; // 纯文本写入，杜绝 HTML 注入

  li.append(text, makeIconButton('edit-btn', 'edit', '✎'), makeIconButton('del-btn', 'delete', '×'));
  return li;
}

function syncEmptyTip(shownCount: number): void {
  emptyTip.style.display = shownCount > 0 ? 'none' : '';
  if (shownCount === 0) {
    emptyTip.textContent = todos.length > 0 ? '当前筛选下没有任务' : '暂无待办事项';
  }
}

function render(): void {
  const shown = filterTodos(todos, filter);
  list.replaceChildren(...shown.map(createTodoItem));
  syncEmptyTip(shown.length);
}

function setFilter(next: Filter): void {
  filter = next;
  filterBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.filter === next));
  render();
}

function isFilter(value: string | undefined): value is Filter {
  return value === 'all' || value === 'active' || value === 'done';
}

interface ClickTarget {
  item: HTMLLIElement;
  id: number;
}

// 委托回调第一步：把点击事件翻译成「点了哪一条」，任何异常目标都在这里被挡掉
function resolveClickTarget(target: EventTarget | null): ClickTarget | null {
  if (!(target instanceof Element)) return null; // 文字节点等非常规目标
  const li = target.closest('li');
  if (!(li instanceof HTMLLIElement) || !list.contains(li)) return null; // 点击列表空白处或不属于本列表的 li
  const id = parseId(li.dataset.id); // dataset.id 是字符串，非法值直接为 null
  if (id === null) return null;
  return { item: li, id };
}

// 按钮是否被点中：按钮内包着 span，所以要 closest 上溯，再用 contains 确认归属
function isActionClicked(
  target: EventTarget | null,
  item: HTMLLIElement,
  action: string
): boolean {
  if (!(target instanceof Element)) return false;
  const btn = target.closest(`[data-action="${action}"]`);
  return btn !== null && item.contains(btn);
}

function handleListClick(e: MouseEvent): void {
  const hit = resolveClickTarget(e.target);
  if (hit === null) return;

  const { item, id } = hit;

  if (isActionClicked(e.target, item, 'delete')) {
    commit(removeTodo(todos, id));
    return; // 删除后必须结束，否则会连带触发下面的切换分支
  }

  if (isActionClicked(e.target, item, 'edit')) {
    startEdit(item, id);
    return;
  }

  commit(toggleTodo(todos, id));
}

function bindEvents(): void {
  // 事件委托：列表内所有点击统一交给父容器 ul 处理
  list.addEventListener('click', handleListClick);

  addBtn.addEventListener('click', handleAdd);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdd();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.filter;
      if (isFilter(value)) setFilter(value);
    });
  });

  clearBtn?.addEventListener('click', () => commit(clearCompleted(todos)));
}

bindEvents();
render();
