import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useTheme } from './context/ThemeContext';
import { SiteNav } from './components/SiteNav';
import { HomePage } from './pages/HomePage';
import { TodoPage } from './pages/TodoPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ROUTES } from './routes';

export function App() {
  // 主题在 Provider 里、Provider 在 App 外，所以切页时这里只是重渲染，theme 状态不会归零
  const { theme } = useTheme();

  return (
    <BrowserRouter>
      <div className={theme === 'dark' ? 'app-shell theme-dark' : 'app-shell'}>
        <SiteNav />
        <Routes>
          <Route path={ROUTES.home} element={<HomePage />} />
          <Route path={ROUTES.todos} element={<TodoPage />} />
          {/* path="*" 必须留在最后：没有它，未知路径会渲染成一片空白而不是 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
