// 任务 3 的第 1 版：AI（Kimi Code / k3）按 Prompt 生成的测试草稿
// 全部通过，但审查发现 4 条是无意义断言、3 个维度完全没覆盖 —— 原样保留作证据
import { describe, expect, it } from 'vitest';
import { addTodo, toggleTodo, type Todo } from '../src/todo';

let todos: Todo[] = [];

describe('addTodo 测试', () => {
  it('应该能添加一条任务', () => {
    addTodo(todos, '写作业', Date.now());
    todos.length === 1; // 检查长度是 1
  });

  it('应该能添加多条任务', () => {
    const result = addTodo(todos, '写作业', Date.now());
    expect(result.length).toBe(1);
    expect(result).toBeTruthy();
  });

  it('空字符串不能添加', () => {
    expect(addTodo([], '  ', Date.now()).length).toBe(0);
  });
});

describe('toggleTodo 测试', () => {
  it('切换后任务应该变成已完成', () => {
    const list: Todo[] = [{ id: 1, text: '写作业', completed: false }];
    const result = toggleTodo(list, 1);
    expect(result).toBeTruthy();
    expect(result.length).toBe(1);
  });

  it('切换不存在的 id 不应该报错', () => {
    const list: Todo[] = [{ id: 1, text: '写作业', completed: false }];
    expect(toggleTodo(list, 2)).toBeTruthy();
  });
});
