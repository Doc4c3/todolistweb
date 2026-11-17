// 持久化层：把 todos <-> localStorage 的读写收拢在这里，
// 存储对象通过参数注入（默认 localStorage），单测里塞一个假对象即可，不需要浏览器环境。
import { STORAGE_KEY, parseTodos, type Todo } from './todo';

interface Readable {
  getItem(key: string): string | null;
}

interface Writable {
  setItem(key: string, value: string): void;
}

export function loadTodos(storage: Readable = localStorage): Todo[] {
  return parseTodos(storage.getItem(STORAGE_KEY));
}

export function saveTodos(todos: readonly Todo[], storage: Writable = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(todos));
}
