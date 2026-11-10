import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { TodoApp } from './components/TodoApp';

// 整个应用只有这一处需要拿 DOM：React 的挂载点
const container = document.getElementById('root');
if (container === null) throw new Error('main.tsx: 找不到 #root 挂载点');

createRoot(container).render(
  <StrictMode>
    <TodoApp />
  </StrictMode>
);
