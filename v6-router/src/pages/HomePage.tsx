import { Link } from 'react-router-dom';
import { ROUTES } from '../routes';

export function HomePage() {
  return (
    <main className="page-card">
      <h1>
        Todo 列表 <small>V6.0 多页路由</small>
      </h1>
      <p className="page-lead">
        这是 W12 单页 Todo 的工程化版本：业务组件没动，外面套上了路由。首页只是入口，真正的
        Todo 在 <code>{ROUTES.todos}</code> 里。
      </p>
      <ul className="feature-list">
        <li>React Router：/ → 首页，/todos → 待办，其余路径 → 兜底页</li>
        <li>NavLink 自动高亮当前页，站内跳转不刷新页面</li>
        <li>主题与数据跨页保持：主题靠 Provider，数据靠 localStorage</li>
      </ul>
      <Link className="cta-link" to={ROUTES.todos}>
        进入待办页 →
      </Link>
    </main>
  );
}
