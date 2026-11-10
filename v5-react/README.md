# Todo 列表 V5.0 —— React 组件化重构

把 W10 的原生 DOM 版（Vite + TS）重构成 React：**4 个组件、props 向下、事件向上、useState 驱动**，数据层的纯函数一行没改，25 条单测原样复用。

## 组件结构

```
main.tsx            只做一件事：createRoot 挂载（全项目唯一一处 getElementById）
└─ TodoApp.tsx      持有 todos / filter 两个 state；所有写操作都是 setTodos(prev => 纯函数(prev))
   ├─ TodoForm.tsx  受控输入 + form 提交；只往上抛 onAdd(text)
   ├─ TodoList.tsx  只做 map，不持有数据、不改数据
   │  └─ TodoItem.tsx  单个任务的展示与编辑态；往上抛 onToggle / onRemove / onEdit
   └─ 筛选按钮 / 空提示（直接写在 TodoApp 里）
```

三条边界：

1. 子组件不 import `todo.ts` / `storage.ts`，拿不到数据层；
2. 事件只向上抛「发生了什么」（`onAdd(text)`），不告诉父组件「怎么改 state」；
3. 所有 state 更新走 `setTodos((prev) => addTodo(prev, text, nextId()))` 这种不可变纯函数形态。

## 双轨验证怎么跑

```bash
npm run dev      # 开发服务器（暴露 window.__todos() 供核对 state）
npm run test     # 轨道 A：25 条单测（数据层回归）
npm run build    # tsc --noEmit && vite build
npm run lint     # eslint src --ext .ts,.tsx（complexity 10 / max-depth 3 / no-explicit-any）
```

轨道 B（UI 行为）在浏览器里做：每步操作后同时读 **页面 li（文本 + class）**、**`__todos()`**、**`localStorage`** 三处，逐项比对。三者一致才算「State 真实驱动 UI」。

## 源码级自查

```bash
grep -rn "document.querySelector\|document.getElementById\|innerHTML" src/components/   # 零命中
grep -rn "document.querySelector\|document.getElementById\|innerHTML" src/             # 仅 main.tsx:7 的挂载点
```

`src/components/` 里没有任何 DOM API —— 挂载点是 React 启动必须的一次性调用，不属于「手动改 DOM」。

## review/

`review/TodoApp.fake.original.tsx` 是模板给的「假 React」靶子代码原样保存，`review/TodoApp.fake.fixed.tsx` 是修复版。两个文件都不参与构建与类型检查，只作审查取证用；修复版曾临时拷进 `src/components/` 在浏览器里跑过一遍（见日志任务 3）。

## 已知限制

- 编辑态 Enter 与 blur 都会收尾，用 `useRef` 的 settled 标志只执行一次；没有做撤销
- DOM 层没有自动化测试，靠浏览器人工核对（要自动化需要引入 jsdom / happy-dom）
- `window.__todos` 只在 `import.meta.env.DEV` 下挂载，生产构建不可用（避免把 state 暴露给用户）
