import React, { useState } from 'react';
import { Todo } from '../types';

interface TodoListProps {
  todos: Todo[];
  onAddTodo: (text: string) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
}

const TodoList: React.FC<TodoListProps> = ({ todos, onAddTodo, onToggleTodo, onDeleteTodo }) => {
  const [newTodo, setNewTodo] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodo.trim()) {
      onAddTodo(newTodo.trim());
      setNewTodo('');
    }
  };

  return (
    <div className="w-full mt-6">
      <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
        To-Do List
      </h3>

      <form onSubmit={handleSubmit} className="mb-4 relative">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="เพิ่มสิ่งที่ต้องทำ..."
          className="w-full pl-4 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent shadow-sm"
        />
        <button
          type="submit"
          disabled={!newTodo.trim()}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 bg-orange-400 text-white rounded-lg hover:bg-orange-500 disabled:bg-gray-200 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
        </button>
      </form>

      <div className="space-y-2">
        {todos.length === 0 ? (
          <div className="text-center text-gray-400 py-6 border-2 border-dashed border-gray-100 rounded-xl">
            ยังไม่มีงานวันนี้
          </div>
        ) : (
          todos.map((todo) => (
            <div
              key={todo.id}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                todo.isCompleted 
                  ? 'bg-gray-50 border-gray-100' 
                  : 'bg-white border-gray-100 hover:border-orange-200 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3 flex-1 overflow-hidden">
                <button
                  type="button"
                  onClick={() => onToggleTodo(todo.id)}
                  className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    todo.isCompleted
                      ? 'bg-green-500 border-green-500'
                      : 'border-gray-300 hover:border-orange-400'
                  }`}
                >
                  {todo.isCompleted && (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
                <span className={`truncate ${todo.isCompleted ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                  {todo.text}
                </span>
              </div>
              
              <button
                type="button"
                onClick={() => onDeleteTodo(todo.id)}
                className="ml-2 w-8 h-8 flex items-center justify-center rounded-full bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 transition-all shadow-sm active:scale-95"
                title="ลบงานนี้"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 000-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TodoList;