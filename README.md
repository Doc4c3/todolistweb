# Todo 列表 V2.0（数据驱动 + 持久化）

Web 编程 第 7 周实验项目：把 V2.0 从「能跑的 Todo 列表」升级为「数据驱动、可持久化、可追溯」的工程产物。

## 运行方式

直接用浏览器打开 `index.html`（或用 `python -m http.server` 起本地服务）。

## 三个操作统一走「三步口诀」

```
改数据 → 保存 → 重渲染
```

- **改数据**：三个操作都不改原数组
  - 添加：`todos = [...todos, item]`
  - 删除：`todos = todos.filter(t => t.id !== id)`
  - 切换：`todos = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t)`
- **保存**：`save()` 把新 todos 写入 `localStorage`
- **重渲染**：`render()` 根据新 todos 重画整个列表（DOM 是数据的投影）

## 状态划分

| 状态 | 变量 | 需要 save()？ | 刷新后 |
|---|---|---|---|
| 任务状态 | `todos` | 需要 | 从 localStorage 恢复 |
| 视图状态 | `filter` | 不需要 | 回到默认 `'all'` |

## 事件委托（W8）

列表内不再给每个 li 单独绑事件，所有点击统一委托给父容器 `ul#todo-list`：

- `e.target.closest('li')` 找到任务项，`!item || !list.contains(item)` 兜底空白处点击
- `dataset.id` 读出的是字符串，用 `Number()` 转换后再与数据比较
- 按 `data-action` 分派：`delete` 删除、`edit` 进入编辑态，其余点击切换完成状态
- **删除分支执行后必须 `return`**，否则会连带触发切换（本周调试的缺陷点）
- 编辑态：`✎` 把 li 临时换成输入框，Enter/失焦保存、Esc 取消，空文本视为取消；输入框上的点击 `stopPropagation`，避免冒泡到 ul 触发切换

## 文件结构

```
index.html   页面结构 + 样式 + 筛选按钮
app.js       单一数据源、save/load、四个操作函数、render、ul 上的事件委托
todo.html    W6 基线（DOM 直改版，保留对照）
todo.js      W6 基线
```

## 分支与提交

- 功能分支：`feature/v2-data-driven`（W7）、`feature/v2-event-delegation`（W8）、`feature/v3-typescript`（W9）、`feature/v4-vite`（W10）、`feature/v5-react`（W11），完成后合并回 `main`
- 提交历史：基线 → 数据驱动重构 → 筛选 → 持久化 → 容错修复 → id 修复 → 事件委托重构 + 编辑分支 → TS 重构 + 单测 → Vite 工程化 + ESLint → React 组件化 + 双轨验证

## V3.0（W9）：TypeScript 重构 + 单元测试

`v3-ts/` 是对上面 `app.js` 的重构版本，三层拆分、`strict` 模式、全项目无 `any`：

```
v3-ts/src/todo.ts       纯数据层：interface Todo、增删改查、parseId（dataset.id 转型）、parseTodos（脏数据过滤）
v3-ts/src/storage.ts    持久化层：loadTodos / saveTodos，存储对象参数注入
v3-ts/src/main.ts       DOM 层：事件委托 + 渲染，不含业务规则
v3-ts/tests/            14 条手写单测 + 11 条修补用例，npm run test 全绿
```

运行：`cd v3-ts && npm install && npm run test && npm run typecheck && npm run build`，然后打开 `v3-ts/index.html`。

## V4.0（W10）：迁入 Vite + ESLint/Prettier + strict

`v4-vite/` 是 V3.0 的工程化版本，同一份业务代码搬进真正的 Vite 工程：

```
v4-vite/index.html        Vite 入口（<script type="module" src="/src/main.ts">）
v4-vite/src/style.css     样式从 index.html 内联搬出来，由 main.ts import 交给 Vite 打包
v4-vite/vite.config.ts    build.outDir + vitest 的 test.include 合成一份配置
v4-vite/.eslintrc.cjs     complexity:10 / max-depth:3 / no-explicit-any:error
```

- `npm run build` = `tsc --noEmit && vite build`，`npm run test` = `vitest run`
- `npx eslint src --ext .ts`：0 error / 0 warning（ESLint 8 不认 `.ts`，必须带 `--ext .ts`）
- 复杂度实测：委托回调 9 → 拆成 `resolveClickTarget` 5 + `handleListClick` 4；`render` 6 → 1
- 运行：`cd v4-vite && npm install && npm run build && npm run preview`


## V5.0（W11）：React 组件化

`v5-react/` 把 W10 的原生 DOM 版重构成 React，数据层（`src/todo.ts` / `src/storage.ts`）与 25 条单测原样复用：

```
v5-react/src/main.tsx          唯一一处 getElementById：React 挂载点
v5-react/src/components/       TodoApp（持有 state）/ TodoForm / TodoList / TodoItem
v5-react/review/               模板给的「假 React」靶子代码原样保存 + AI 修复版（不参与构建）
```

- 数据向下传、事件向上传；所有 state 更新都是 `setTodos((prev) => 纯函数(prev))`
- 自查：`grep -rn "document.\|innerHTML" src/components/` 零命中（挂载点除外）
- 双轨验证：`npm run test` 25 passed + 浏览器里逐项比对页面 li / `window.__todos()` / localStorage
- 运行：`cd v5-react && npm install && npm run dev`


## V6.0 RC（W13）：React Router 多页工程化

`v6-router/` 在 V5.1（Context 主题 + localStorage 持久化）之上只做路由升级，业务组件未重写：

```
v6-router/src/App.tsx            BrowserRouter + 三条路由（/ 、/todos 、*）
v6-router/src/pages/             HomePage / TodoPage（原样挂 TodoApp）/ NotFoundPage
v6-router/src/components/SiteNav.tsx   NavLink 站内导航 + 全局主题按钮
v6-router/src/routes.ts          路径常量：/ 与 /todos 只在这里定义一次
```

- 主题留在 `main.tsx` 的 `<ThemeProvider>`（在 `<BrowserRouter>` 之外），切路由只替换 `<Routes>` 子树，theme 不会重置
- 数据跨页靠 `useState(loadTodos)` 惰性初始化：TodoPage 重新挂载时重读 localStorage，不是内存态复用
- 未知路径由 `<Route path="*">` 兜底，`vite preview` 对任意路径都返回 200 + index.html（SPA fallback）
- 验证：`npx tsc --noEmit` 0 错、`npm run build` 成功、`npm run lint` 0 problem、`npm test` 25 passed
- 运行：`cd v6-router && npm install && npm run build && npm run preview`
