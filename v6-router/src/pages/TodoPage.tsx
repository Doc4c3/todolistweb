// TodoPage 只做一层容器：W12 的 TodoApp 原样挂进来，状态逻辑一行都没有重写。
// TodoApp 内部用 useState(loadTodos) 惰性初始化，离开本页再回来时会重新从 localStorage 读回数据。
import { TodoApp } from '../components/TodoApp';

export function TodoPage() {
  return <TodoApp />;
}
