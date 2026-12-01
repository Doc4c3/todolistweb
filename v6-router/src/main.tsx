import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { App } from './App';
import { ThemeProvider } from './context/ThemeContext';

// 整个应用只有这一处需要拿 DOM：React 的挂载点
const container = document.getElementById('root');
if (container === null) throw new Error('main.tsx: 找不到 #root 挂载点');

// ThemeProvider 放在 BrowserRouter 外面：路由切换只换 <Routes> 里的子树，
// 外层的 Provider 不会重新挂载，主题状态才能跨页保留。
createRoot(container).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
);
