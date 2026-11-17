// 主题切换按钮：消费 ThemeContext 的第二个组件（第一个是 TodoApp）
import { useTheme } from '../context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label="切换主题"
      title={theme === 'light' ? '切换到深色主题' : '切换到浅色主题'}
    >
      {theme === 'light' ? '🌙 深色' : '☀️ 浅色'}
    </button>
  );
}
