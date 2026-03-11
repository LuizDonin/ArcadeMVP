
import React, { useState, useCallback } from 'react';
import { TaskCategory, TaskItem } from '../types';
import TaskItemComponent from './TaskItem';

interface TaskBoxProps {
  category: TaskCategory;
  items: TaskItem[];
  onUpdate: (updatedItems: TaskItem[]) => void;
  isReadOnly: boolean;
}

const TaskBox: React.FC<TaskBoxProps> = ({ category, items, onUpdate, isReadOnly }) => {
  const [newItemText, setNewItemText] = useState('');

  const handleAddItem = () => {
    if (newItemText.trim() === '' || isReadOnly) return;
    const newItem: TaskItem = {
      id: crypto.randomUUID(),
      text: newItemText.trim(),
      completed: false,
      approved: false,
      comments: [],
    };
    onUpdate([...items, newItem].sort((a, b) => a.text.localeCompare(b.text)));
    setNewItemText('');
  };

  return (
    <div className="bg-[#16181d] p-6 rounded-[28px] border border-slate-800/40 flex flex-col gap-6 shadow-xl hover:border-slate-800 transition-all">
      <div className="flex justify-between items-center">
        <h3 className="font-black text-xs uppercase tracking-[0.2em] text-indigo-400">{category}</h3>
        <span className="bg-slate-800 text-slate-400 text-[10px] font-black px-2 py-0.5 rounded-lg border border-slate-700/50">
          {items.length} ITENS
        </span>
      </div>

      {!isReadOnly && (
        <form onSubmit={(e) => { e.preventDefault(); handleAddItem(); }} className="relative group">
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="Adicionar nova retranca..."
            className="w-full bg-slate-900/50 border border-slate-800/60 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-700 font-medium"
          />
          <button type="submit" className="absolute right-3 top-2.5 p-2 bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-500/20 active:scale-90 transition-transform">
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
             </svg>
          </button>
        </form>
      )}

      <div className="space-y-4 overflow-y-auto max-h-[500px] pr-1 scrollbar-thin scrollbar-thumb-slate-800">
        {items.map(item => (
          <TaskItemComponent
            key={item.id}
            item={item}
            category={category}
            onUpdate={(updated) => onUpdate(items.map(i => i.id === updated.id ? updated : i))}
            onDelete={(id) => onUpdate(items.filter(i => i.id !== id))}
            isReadOnly={isReadOnly}
          />
        ))}
        {items.length === 0 && (
            <div className="py-8 text-center border-2 border-dashed border-slate-800/50 rounded-2xl">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Lista Vazia</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default TaskBox;
