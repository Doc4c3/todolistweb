// 站内导航：NavLink 会自动给当前匹配的链接加上 active 类，不需要手写 location 判断
import { NavLink } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import { ROUTES } from '../routes';

export function SiteNav() {
  return (
    <nav className="site-nav">
      <span className="brand">Todo V6.0</span>
      {/* end：只在精确命中 / 时才高亮，否则 /todos 会让首页链接一直亮着 */}
      <NavLink to={ROUTES.home} end>
        首页
      </NavLink>
      <NavLink to={ROUTES.todos}>待办</NavLink>
      <ThemeToggle />
    </nav>
  );
}
