// Todo 列表 V3.0 —— 纯数据层（无 DOM、无 localStorage 依赖，可直接被单测覆盖）
// V2.0 的四个操作都是「改数据 → save → render」，这里只保留「改数据」这一层：
// 输入一个 todos，返回一个新的 todos，绝不触碰原数组，也不碰 DOM。

export interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export type Filter = 'all' | 'active' | 'done';

export const STORAGE_KEY = 'todos';

// id：以时间戳为基准，同一毫秒内连续添加时递增避让（Date.now() 会撞号）
let lastId = 0;

export function nextId(): number {
  const now = Date.now();
  lastId = now > lastId ? now : lastId + 1;
  return lastId;
}

// dataset.id 读出来永远是字符串，且可能是 undefined / '' / 'abc'，统一在这里收口成 number | null
export function parseId(raw: string | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const id = Number(trimmed);
  return isId(id) ? id : null;
}

// 类型守卫：既是 TS 的窄化工具，也是脏数据过滤器
export function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'number' &&
    Number.isInteger(v.id) &&
    v.id > 0 &&
    typeof v.text === 'string' &&
    typeof v.completed === 'boolean'
  );
}

function isId(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

// 添加：内容为空只返回副本（不入库）；id 必须由调用方给出或由 nextId() 生成
export function addTodo(todos: readonly Todo[], text: string, id: number = nextId()): Todo[] {
  const trimmed = text.trim();
  if (trimmed === '') return [...todos];
  if (!isId(id)) {
    throw new RangeError(`addTodo(): id 必须是正整数，收到 ${String(id)}`);
  }
  return [...todos, { id, text: trimmed, completed: false }];
}

// 切换：map + 展开，只替换匹配的那一条；id 非法或找不到时原样返回副本
export function toggleTodo(todos: readonly Todo[], id: number): Todo[] {
  if (!isId(id)) return [...todos];
  return todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
}

export function removeTodo(todos: readonly Todo[], id: number): Todo[] {
  if (!isId(id)) return [...todos];
  return todos.filter((t) => t.id !== id);
}

export function clearCompleted(todos: readonly Todo[]): Todo[] {
  return todos.filter((t) => !t.completed);
}

export function editTodo(todos: readonly Todo[], id: number, text: string): Todo[] {
  const trimmed = text.trim();
  if (!isId(id) || trimmed === '') return [...todos];
  return todos.map((t) => (t.id === id ? { ...t, text: trimmed } : t));
}

// 视图状态与任务状态分开：filter 只影响显示哪些，不改数据
export function filterTodos(todos: readonly Todo[], filter: Filter): Todo[] {
  if (filter === 'done') return todos.filter((t) => t.completed);
  if (filter === 'active') return todos.filter((t) => !t.completed);
  return [...todos];
}

// 从 localStorage 的原始字符串恢复：坏 JSON / 非数组 / 元素字段不全，逐层兜底
export function parseTodos(raw: string | null): Todo[] {
  if (raw === null) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return data.filter(isTodo);
}
