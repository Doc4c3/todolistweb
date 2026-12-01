// 路径常量：路由表、导航条、页面里的跳转都引用这里。
// 之前 '/' 和 '/todos' 在 4 个文件里各写一遍，改一个路径得靠全局搜索，漏改一处就是死链，tsc 也发现不了。
export const ROUTES = {
  home: '/',
  todos: '/todos'
} as const;
