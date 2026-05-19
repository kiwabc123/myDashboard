'use client';

import { Trash2 } from 'lucide-react';
import { useState } from 'react';

interface FocusItem {
  id: string;
  title: string;
  completed: boolean;
}

export function TodaysFocus() {
  const [items, setItems] = useState<FocusItem[]>([
  ]);

  const [newItem, setNewItem] = useState('');

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  const addItem = () => {
    if (!newItem.trim()) return;

    setItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        title: newItem.trim(),
        completed: false,
      },
    ]);

    setNewItem('');
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="card">
      <h2 className="card-title">
        👨‍💻 Today's Focus
      </h2>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 hover:bg-slate-800 p-2 rounded group"
          >
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => toggleItem(item.id)}
              className="w-5 h-5 rounded accent-blue-500"
            />

            <span
              className={`flex-1 ${
                item.completed
                  ? 'line-through text-slate-500'
                  : 'text-slate-200'
              }`}
            >
              {item.title}
            </span>

            <button
              onClick={() => deleteItem(item.id)}
              className="opacity-0 group-hover:opacity-100 transition text-red-400 hover:text-red-300"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}

        <div className="flex gap-2 mt-4 pt-4 border-t border-slate-700">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) =>
              e.key === 'Enter' && addItem()
            }
            placeholder="Add new focus item..."
            className="input flex-1"
          />

          <button
            onClick={addItem}
            className="button"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}