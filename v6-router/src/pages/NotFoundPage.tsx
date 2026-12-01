import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../routes';

export function NotFoundPage() {
  // useLocation 拿到当前真实路径，把用户输错的地址回显出来，比一张干巴巴的 404 图好排查
  const { pathname } = useLocation();

  return (
    <main className="page-card">
      <h1>
        404 <small>页面不存在</small>
      </h1>
      <p className="page-lead">
        没有匹配到路由 <code>{pathname}</code>，路由表里只有 <code>{ROUTES.home}</code> 和{' '}
        <code>{ROUTES.todos}</code>。
      </p>
      <Link className="cta-link" to={ROUTES.home}>
        ← 回首页
      </Link>
    </main>
  );
}
