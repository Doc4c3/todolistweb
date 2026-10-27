# Todo 列表 V3.0 —— TypeScript 重构 + 单元测试

在 V2.0（数据驱动 + 事件委托 + 筛选 + 持久化）的基础上做两件事：

1. 把 `app.js` 按「数据层 / 持久化层 / DOM 层」三层拆开，全程 TS 类型约束，`strict: true` 下零错误，全项目无 `any`。
2. 用 vitest 为单位测试落地：14 条手写用例（addTodo / toggleTodo）+ 11 条修补用例（AI 草稿漏掉的边界）。

## 目录

```
todo-ts/
├── src/
│   ├── todo.ts      纯数据层：类型定义、增删改查、id 生成、dataset.id 转型、脏数据解析
│   ├── storage.ts    持久化层：loadTodos / saveTodos，存储对象参数注入（默认 localStorage）
│   └── main.ts       DOM 层：抓节点、事件委托、渲染；不含业务规则
├── tests/
│   ├── todo.hand.test.ts      任务 2：手写单测（14 条）
│   └── todo.ai-fixed.test.ts  任务 3：修补 AI 草稿漏掉的用例（11 条）
├── ai-draft/todo.ai.test.ts   AI 第一版草稿，原样保留作对照（5 条全绿但无有效断言）
├── index.html                页面（构建产物 dist/app.js 由 esbuild 打包）
├── tsconfig.json             strict + noImplicitAny + noUnused*
└── vitest.config.ts          默认只跑 tests/，草稿用 vitest.draft.config.ts 单独跑
```

## 命令

```bash
npm install
npm run test        # vitest run：25 条用例
npm run test:draft  # 只跑 ai-draft 里的 AI 草稿（5 条）
npm run typecheck   # tsc --noEmit
npm run build       # esbuild 打包 src/main.ts -> dist/app.js，然后打开 index.html
```

## 类型设计的三个关键点

1. **`interface Todo`** 是唯一的数据形状，任何函数都只收发 `Todo`，不再靠脑记字段。
2. **`parseId(raw: string | null | undefined): number | null`** 收口 `dataset.id` 的转型：读出来是字符串、可能是 `undefined`、可能是 `'abc'`，一律在入口转成 `number | null`，`main.ts` 里 `if (id === null) return;` 直接挡住，不再出现 `NaN` 参与比较。
3. **`isTodo(value: unknown): value is Todo`** 类型守卫兼脏数据过滤器：`[1,2,3]`、`null`、缺字段的条目在 `parseTodos` 里被过滤掉，解决了 W7 遗留的「渲染出空条目」问题。

## 契约（测试里被钉住的行为）

- 所有操作函数都是纯函数：返回新数组，**绝不修改传入的数组**。
- `addTodo` 的 id 必须为正整数，否则抛 `RangeError`；文本先 `trim`，空文本不入库。
- `toggleTodo` / `removeTodo` / `editTodo` 遇到非法 id（`NaN` / `0` / 负数 / 小数）原样返回副本，不报错、不误伤。
- `filter` 只是视图状态，不写 `localStorage`。

## 已知限制

- 数据里出现重复 id 时 `toggleTodo` 会把两条一起切换；唯一性由 `addTodo` 保证（`nextId()` 同毫秒递增）。
- 未做 DOM 层单测（事件委托分支靠手工验证），要覆盖需要引入 jsdom 或 happy-dom。
