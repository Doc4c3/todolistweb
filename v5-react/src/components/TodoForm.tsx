import { useState, type FormEvent } from 'react';

interface TodoFormProps {
  /** 事件向上传：只把「用户要添加的文本」交出去，不碰数据层 */
  onAdd: (text: string) => void;
}

export function TodoForm({ onAdd }: TodoFormProps) {
  const [text, setText] = useState('');
  const [placeholder, setPlaceholder] = useState('输入待办事项，回车或点击添加');

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (text.trim() === '') {
      setText('');
      setPlaceholder('内容不能为空，请输入待办事项');
      return;
    }
    onAdd(text);
    setText('');
    setPlaceholder('输入待办事项，回车或点击添加');
  };

  return (
    <form className="input-row" onSubmit={handleSubmit}>
      <input
        className="todo-input"
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="add-btn" type="submit">
        添加
      </button>
    </form>
  );
}
