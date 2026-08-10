import React, { useState } from 'react';
import { Plus, RotateCcw, Trash2, Check } from 'lucide-react';

export default function TodayFloorCard({
  floorItems,
  onToggleItem,
  onAddItem,
  onDeleteItem,
  onResetFloor
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddItem({
      id: `task-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || 'Floor task',
      completed: false
    });

    setTitle('');
    setSubtitle('');
    setIsAdding(false);
  };

  return (
    <div className="card floor-card">
      <div className="card-header-row">
        <h2 className="card-title">TODAY'S FLOOR — DO ONLY THESE THREE</h2>
        <div className="card-actions">
          {!isAdding && (
            <button
              className="btn-text"
              onClick={() => setIsAdding(true)}
              title="Add Task to Floor"
            >
              <Plus size={16} /> Add Task
            </button>
          )}
          <button
            className="btn-text"
            onClick={onResetFloor}
            title="Reset Floor Tasks to Default"
          >
            <RotateCcw size={15} /> Reset
          </button>
        </div>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="floor-add-form">
          <div className="form-input-group">
            <label className="form-label">TASK TITLE</label>
            <input
              type="text"
              className="input-field input-full-width"
              placeholder="e.g. Read Material A, sections 1–3 only"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="form-input-group">
            <label className="form-label">TASK DETAILS / SUBTEXT</label>
            <input
              type="text"
              className="input-field input-full-width"
              placeholder="e.g. ~2 pomodoros · bias-variance decomposition"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>

          <div className="form-actions-right">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsAdding(false);
                setTitle('');
                setSubtitle('');
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary-sm">
              <Check size={16} /> Save Task
            </button>
          </div>
        </form>
      )}

      <div className="floor-list">
        {floorItems.map((item) => (
          <div
            key={item.id}
            className={`floor-item ${item.completed ? 'completed' : ''}`}
            onClick={() => onToggleItem(item.id)}
          >
            <div className={`custom-checkbox ${item.completed ? 'checked' : ''}`}>
              {item.completed && <Check size={14} strokeWidth={3} />}
            </div>

            <div className="floor-item-content">
              <div className="floor-item-title">{item.title}</div>
              {item.subtitle && <div className="floor-item-subtitle">{item.subtitle}</div>}
            </div>

            <button
              type="button"
              className="btn-delete"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteItem(item.id);
              }}
              title="Delete task"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
