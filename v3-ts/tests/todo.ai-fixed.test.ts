// 任务 3 ③：修补 AI 漏掉 / 写错的用例（AI 草稿原样留在 ai-draft/ 作对照）
// 补的都是「断言无效」和「9 维度漏测」两类问题：
// 内容而非长度、不可变性、字符串转型、脏数据、依赖注入。
import { describe, expect, it } from 'vitest';
import { addTodo, parseId, parseTodos, toggleTodo, type Todo } from '../src/todo';
import { loadTodos, saveTodos } from '../src/storage';

function base(): Todo[] {
  return [{ id: 1, text: '写作业', completed: false }];
}

describe('修补 1：断言要测内容，不能只测长度（AI 只写了 toBe(1)）', () => {
  it('addTodo 之后 entry 的三个字段都要对', () => {
    const next = addTodo([], '  写作业  ', 7);
    expect(next).toHaveLength(1);
    expect(next[0]).toEqual({ id: 7, text: '写作业', completed: false });
  });

  it('toggleTodo 后 completed 要真翻转（AI 只写了 toBeTruthy）', () => {
    const next = toggleTodo(base(), 1);
    expect(next[0]?.completed).toBe(true);
    expect(next[0]?.text).toBe('写作业');
    expect(next[0]?.id).toBe(1);
  });
});

describe('修补 2：不可变性 —— AI 完全没测的维度', () => {
  it('addTodo / toggleTodo 都不修改传入的数组', () => {
    const todos = base();
    addTodo(todos, '跑步', 2);
    toggleTodo(todos, 1);
    expect(todos).toEqual(base());
  });
});

describe('修补 3：dataset.id 字符串 → number 的转型（空值/格式/类型）', () => {
  it('数字字符串转成 number', () => {
    expect(parseId('12')).toBe(12);
    expect(parseId(' 12 ')).toBe(12);
  });

  it('undefined / 空串 / 非数字 / 非正数一律 null', () => {
    expect(parseId(undefined)).toBeNull();
    expect(parseId(null)).toBeNull();
    expect(parseId('')).toBeNull();
    expect(parseId('abc')).toBeNull();
    expect(parseId('0')).toBeNull();
    expect(parseId('-3')).toBeNull();
    expect(parseId('1.5')).toBeNull();
  });
});

describe('修补 4：localStorage 脏数据（空值 + 格式 + 类型）', () => {
  it('没存过 / 坏 JSON / 不是数组 → 空列表', () => {
    expect(parseTodos(null)).toEqual([]);
    expect(parseTodos('{ 坏掉的 JSON')).toEqual([]);
    expect(parseTodos('{"a":1}')).toEqual([]);
  });

  it('[1,2,3] 这种元素不是 Todo 的数组要被过滤掉（W7 遗留的渲染空条目问题）', () => {
    expect(parseTodos('[1,2,3]')).toEqual([]);
    expect(parseTodos('[{"id":1,"text":"写作业","completed":false},null,{"id":"2"}]')).toEqual([
      { id: 1, text: '写作业', completed: false }
    ]);
  });

  it('合法数据原样恢复', () => {
    expect(parseTodos('[{"id":1,"text":"写作业","completed":false}]')).toEqual(base());
  });
});

describe('修补 5：依赖注入 —— 不依赖真实 localStorage', () => {
  it('saveTodos 写入的是 JSON，loadTodos 读得回来', () => {
    const store = new Map<string, string>();
    const fake = {
      getItem: (k: string): string | null => store.get(k) ?? null,
      setItem: (k: string, v: string): void => void store.set(k, v)
    };
    saveTodos(base(), fake);
    expect(loadTodos(fake)).toEqual(base());
  });
});

describe('修补 6：重复 id 与超大 id（重复 / 越界）', () => {
  it('重复 id 会同时切换，当前依赖 addTodo 保证 id 唯一', () => {
    const dup: Todo[] = [
      { id: 1, text: 'A', completed: false },
      { id: 1, text: 'B', completed: false }
    ];
    const next = toggleTodo(dup, 1);
    expect(next.every((t) => t.completed)).toBe(true);
  });

  it('超大 id 当作找不到处理，数据不变', () => {
    expect(toggleTodo(base(), Number.MAX_SAFE_INTEGER)).toEqual(base());
  });
});
