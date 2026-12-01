/// <reference types="vite/client" />
import type { Todo } from './todo';

declare global {
  interface Window {
    /** 仅开发环境：读取当前 todos，用于在控制台核对「页面呈现」与「State 数据」 */
    __todos?: () => Todo[];
  }
}
