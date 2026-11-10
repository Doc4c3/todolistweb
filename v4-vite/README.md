# Todo 列表 V4.0 —— Vite 工程化收尾

在 V3.0（TS 三层拆分 + 25 条单测）的基础上做工程化收尾：迁入真实 Vite 工程，接上 ESLint + Prettier + strict，并把"改完怎么验证没改坏业务"变成可执行的流程。

## 目录

```
vite-todo/
├── index.html            页面骨架（Vite 入口，<script type="module" src="/src/main.ts">）
├── src/
│   ├── main.ts           DOM 层：抓节点 / 事件委托 / 渲染
│   ├── todo.ts           纯数据层：类型、增删改查、parseId、parseTodos
│   ├── storage.ts        持久化层：loadTodos / saveTodos（存储对象参数注入）
│   └── style.css         样式（由 main.ts 里 import './style.css' 交给 Vite 处理）
├── tests/                25 条单测（手写 14 + 修补 11）
├── vite.config.ts        build.outDir + vitest 的 test.include 合成一份配置
├── tsconfig.json         strict + noImplicitAny + noUnused*
├── .eslintrc.cjs         complexity:10 / max-depth:3 / @typescript-eslint/no-explicit-any:error
└── .prettierrc           单引号、printWidth 100、无尾逗号
```

## 命令

```bash
npm install
npm run dev        # Vite 开发服务器（改完即热更新）
npm run build      # tsc --noEmit && vite build → dist/
npm run preview    # 预览构建产物
npm run test       # vitest run（25 条）
npm run lint       # eslint src/ --ext .ts
npm run format     # prettier --write
```

## 脚本与配置的三个约定

1. `"build": "tsc --noEmit && vite build"`：先类型检查再打包，类型不过就不产出 dist。
2. `"test": "vitest run"`：vitest 与 Vite 共用 `vite.config.ts` 里的 `test` 字段，不再单独维护一份测试配置。
3. `strict: true` + `noImplicitAny` + `noUnusedLocals/Parameters`：类型层面零妥协，全项目无 `any`。

## ESLint 三条规则与实测

- `complexity: ['error', 10]`、`max-depth: ['error', 3]`、`@typescript-eslint/no-explicit-any: 'error'`
- 当前状态：`npx eslint src --ext .ts` → **0 error / 0 warning**
- 注意：ESLint 8 默认只扫 `.js`，直接 `npx eslint src/` 会报 "No files matching the pattern"，必须带 `--ext .ts`（`npm run lint` 已带）
- 复杂度实测（把阈值临时压到 1 让 ESLint 报出真实值）：重构前最高是 `ul` 的委托回调 **9**、`render` **6**；重构后 DOM 层最高 `resolveClickTarget` **5**、`handleListClick` **4**、`render` **1**，全项目最高仍是数据层的 `isTodo` **7**

## 已知限制

- 数据里出现重复 id 时 `toggleTodo` 会同时切换两条，唯一性由 `addTodo` 保证
- DOM 层没有单测（靠构建产物 + 浏览器交互实测），要自动化需引入 jsdom / happy-dom
