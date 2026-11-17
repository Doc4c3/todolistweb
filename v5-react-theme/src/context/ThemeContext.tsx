// 主题上下文：theme 状态与切换方法通过 Context 下发，组件不再层层传 props
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

// 默认值给 null：在 Provider 外消费时能在 useTheme 里第一时间抛错，而不是拿到 undefined 静默出错
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');

  // useMemo 固定 value 引用：避免 Provider 每次渲染都发新对象、连累所有消费者重渲染
  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx === null) throw new Error('useTheme 必须在 <ThemeProvider> 内使用');
  return ctx;
}
