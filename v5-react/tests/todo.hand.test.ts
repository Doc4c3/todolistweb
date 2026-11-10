// 任务 2：基础单测（用例清单：断言内容不信数量 / 空文本 / 脏 id / 不可变 / 状态往返）
// 覆盖 addTodo / toggleTodo 的正常路径与边界：空内容、空白、重复、非法 id、不改原数组、状态往返。
import { describe, expect, it } from 'vitest';
import { addTodo, nextId, toggleTodo, type Todo } from '../src/todo';

function base(): Todo[] {
  return [
    { id: 1, text: '写作业', completed: false },
    { id: 2, text: '背单词', completed: true }
  ];
}

describe('addTodo', () => {
  it('正常添加：长度 +1，字段完整', () => {
    const next = addTodo(base(), '跑步', 3);
    expect(next).toHaveLength(3);
    expect(next[2]).toEqual({ id: 3, text: '跑步', completed: false });
  });

  it('不改动原数组：返回新数组、原数组长度不变', () => {
    const todos = base();
    const next = addTodo(todos, '跑步', 3);
    expect(todos).toHaveLength(2);
    expect(next).not.toBe(todos);
    expect(next[0]).toBe(todos[0]); // 展开只新增，条目本身复用
  });

  it('首尾空白被 trim 掉', () => {
    const next = addTodo([], '  跑步  ', 1);
    expect(next[0]?.text).toBe('跑步');
  });

  it('空字符串不新增', () => {
    expect(addTodo(base(), '', 3)).toEqual(base());
  });

  it('纯空格不新增（不是「长度为 4 的空条目」）', () => {
    expect(addTodo(base(), '    ', 3)).toHaveLength(2);
  });

  it('同内容可以重复添加，靠 id 区分', () => {
    const once = addTodo([], '跑步', 1);
    const twice = addTodo(once, '跑步', 2);
    expect(twice).toHaveLength(2);
    expect(twice[0]?.id).not.toBe(twice[1]?.id);
  });

  it('id 非正整数时抛 RangeError，而不是悄悄写入一条坏数据', () => {
    expect(() => addTodo([], '跑步', 0)).toThrow(RangeError);
    expect(() => addTodo([], '跑步', 1.5)).toThrow(RangeError);
  });

  it('默认 id 连续生成不重复（同一毫秒也要递增）', () => {
    const a = nextId();
    const b = nextId();
    const c = nextId();
    expect(new Set([a, b, c]).size).toBe(3);
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
  });
});

describe('toggleTodo', () => {
  it('正常切换：目标条目取反', () => {
    const next = toggleTodo(base(), 1);
    expect(next[0]?.completed).toBe(true);
  });

  it('只改目标，其他条目原样保留', () => {
    const todos = base();
    const next = toggleTodo(todos, 1);
    expect(next[1]).toBe(todos[1]); // map 未命中的条目直接复用引用
    expect(next[1]?.completed).toBe(true);
  });

  it('不改动原数组：原对象仍是 false', () => {
    const todos = base();
    toggleTodo(todos, 1);
    expect(todos[0]?.completed).toBe(false);
  });

  it('id 不存在时数据不变（空跑也不报错）', () => {
    expect(toggleTodo(base(), 999)).toEqual(base());
  });

  it('连按两次回到原状态（状态维度）', () => {
    const once = toggleTodo(base(), 2);
    const twice = toggleTodo(once, 2);
    expect(twice).toEqual(base());
  });

  it('非法 id（NaN / 0 / 负数 / 小数）直接拒绝，不误伤任何条目', () => {
    const bad = [Number.NaN, 0, -1, 1.5];
    for (const id of bad) {
      expect(toggleTodo(base(), id)).toEqual(base());
    }
  });
});
