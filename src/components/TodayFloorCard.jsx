import React, { useState } from 'react';
import { Plus, RotateCcw, Trash2, Check, Play, Timer, Pencil, Clock, GripVertical, FastForward } from 'lucide-react';

export default function TodayFloorCard({
  floorItems,
  onToggleItem,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onResetFloor,
  activeTaskId,
  onStartTask,
  onReorderItems,
  onDeferUnfinishedToTomorrow,
  onStartFreshNewDay
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(25);

  // Edit Task state
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editEstimatedMinutes, setEditEstimatedMinutes] = useState(25);

  // Drag & Drop State
  const [draggedIndex, setDraggedIndex] = useState(null);

  // Calculate metrics
  const totalEstMinutes = floorItems.reduce((acc, item) => acc + (item.estimatedMinutes || 25), 0);
  const totalElapsedSeconds = floorItems.reduce((acc, item) => acc + (item.elapsedSeconds || 0), 0);
  
  // Remaining estimated time for incomplete, non-skipped tasks
  const activeIncompleteItems = floorItems.filter(i => !i.completed && !i.skipped);
  const remainingEstMinutes = activeIncompleteItems.reduce((acc, item) => {
    const elapsedMins = Math.floor((item.elapsedSeconds || 0) / 60);
    const remainingForTask = Math.max(0, (item.estimatedMinutes || 25) - elapsedMins);
    return acc + remainingForTask;
  }, 0);

  const remainingEstHours = (remainingEstMinutes / 60).toFixed(1);
  const totalPomodoros = Math.ceil(remainingEstMinutes / 25);
  const completedCount = floorItems.filter(i => i.completed).length;
  const skippedCount = floorItems.filter(i => i.skipped).length;

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    if (draggedIndex === null || draggedIndex === index) return;

    if (onReorderItems) {
      const updated = [...floorItems];
      const draggedItem = updated[draggedIndex];
      updated.splice(draggedIndex, 1);
      updated.splice(index, 0, draggedItem);
      setDraggedIndex(index);
      onReorderItems(updated);
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddItem({
      id: `task-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim(),
      completed: false,
      estimatedMinutes: parseInt(estimatedMinutes, 10) || 25,
      elapsedSeconds: 0
    });

    setTitle('');
    setSubtitle('');
    setEstimatedMinutes(25);
    setIsAdding(false);
  };

  const handleStartEdit = (item) => {
    setEditingTaskId(item.id);
    setEditTitle(item.title || '');
    setEditSubtitle(item.subtitle || '');
    setEditEstimatedMinutes(item.estimatedMinutes || 25);
  };

  const handleSaveEdit = (e, item) => {
    e.preventDefault();
    if (!editTitle.trim()) return;

    if (onUpdateItem) {
      onUpdateItem({
        ...item,
        title: editTitle.trim(),
        subtitle: editSubtitle.trim(),
        estimatedMinutes: parseInt(editEstimatedMinutes, 10) || 25
      });
    }

    setEditingTaskId(null);
  };

  return (
    <div className="card floor-card">
      <div className="card-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2 className="card-title" style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', letterSpacing: '0.5px' }}>
          TODAY'S FLOOR
        </h2>
        <div className="card-actions" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {!isAdding && (
            <button
              type="button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: '#0284C7',
                color: '#FFFFFF',
                border: 'none',
                padding: '0.35rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onClick={() => setIsAdding(true)}
              title="Add Task to Floor"
            >
              <Plus size={15} /> Add Task
            </button>
          )}
          {floorItems.some(i => !i.completed && !i.skipped) && (
            <button
              type="button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: '#FFF7ED',
                border: '1px solid #FFEDD5',
                color: '#EA580C',
                padding: '0.35rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onClick={() => {
                const unfinished = floorItems.filter(i => !i.completed && !i.skipped);
                if (onDeferUnfinishedToTomorrow) {
                  onDeferUnfinishedToTomorrow(unfinished);
                }
              }}
              title="Select specific unfinished tasks to move to tomorrow's floor"
            >
              <Clock size={14} /> Move to Tomorrow
            </button>
          )}
          {onStartFreshNewDay && (
            <button
              type="button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: '#F0FDF4',
                border: '1px solid #BBF7D0',
                color: '#15803D',
                padding: '0.35rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onClick={onStartFreshNewDay}
              title="Start a fresh new day: reset daily counters and archive yesterday"
            >
              🌅 Start New Day
            </button>
          )}
          <button
            type="button"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              color: '#64748B',
              padding: '0.35rem 0.65rem',
              borderRadius: '8px',
              fontSize: '0.82rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onClick={onResetFloor}
            title="Reset Floor Tasks to Default"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      {/* Total & Remaining Planned Time Summary Banner */}
      {floorItems.length > 0 && (
        <div style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '0.85rem 1.1rem',
          marginBottom: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#64748B', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              REMAINING PLANNED TIME TODAY
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: '900', color: '#15803D', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <Clock size={18} /> {remainingEstMinutes}m ({remainingEstHours} hrs · ~{totalPomodoros} Pomodoros)
            </div>
            {totalEstMinutes !== remainingEstMinutes && (
              <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '600', marginTop: '2px' }}>
                Total Initial Plan: {totalEstMinutes}m ({(totalEstMinutes/60).toFixed(1)} hrs)
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#1E293B', backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', padding: '0.35rem 0.75rem', borderRadius: '8px' }}>
              {completedCount} / {floorItems.length} Done {skippedCount > 0 ? `(${skippedCount} Skipped)` : ''}
            </span>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#15803D', backgroundColor: '#DCFCE7', border: '1px solid #86EFAC', padding: '0.35rem 0.75rem', borderRadius: '8px' }}>
              ⏱ {Math.floor(totalElapsedSeconds / 60)}m Tracked
            </span>
          </div>
        </div>
      )}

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
            <label className="form-label">TASK DETAILS / SUBTEXT (Optional)</label>
            <textarea
              className="input-field input-full-width"
              placeholder="e.g. Focus on bias-variance decomposition"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              rows={3}
              style={{
                fontFamily: 'inherit',
                resize: 'vertical',
                minHeight: '75px',
                overflowY: 'auto',
                padding: '0.65rem 0.85rem'
              }}
            />
          </div>
          
          <div className="form-input-group">
            <label className="form-label">ESTIMATED MINUTES (TOTAL TIME)</label>
            <input
              type="number"
              className="input-field input-full-width"
              placeholder="e.g. 50"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              min="1"
              required
            />
            <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>
              {estimatedMinutes ? `That's roughly ${Math.ceil(estimatedMinutes / 25)} Pomodoro(s) + breaks.` : ''}
            </div>
          </div>

          <div className="form-actions-right">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsAdding(false);
                setTitle('');
                setSubtitle('');
                setEstimatedMinutes(25);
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
        {floorItems.length === 0 && !isAdding && (
          <div style={{
            textAlign: 'center',
            padding: '2.25rem 1rem',
            border: '2px dashed #E2E8F0',
            borderRadius: '14px',
            margin: '0.5rem 0',
            backgroundColor: '#F8FAFC'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>🎯</div>
            <div style={{ fontWeight: '800', color: '#1E293B', fontSize: '1rem' }}>No Tasks Set For Today</div>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.25rem', marginBottom: '1.1rem' }}>
              Add your custom study tasks for today along with your guessed completion time!
            </p>
            <button
              type="button"
              className="btn btn-primary-sm"
              onClick={() => setIsAdding(true)}
              style={{ margin: '0 auto' }}
            >
              <Plus size={16} /> Add Today's First Task
            </button>
          </div>
        )}

        {floorItems.map((item, index) => {
          const isTaskActive = activeTaskId === item.id;
          const minsElapsed = Math.floor((item.elapsedSeconds || 0) / 60);
          const estMins = item.estimatedMinutes || 25;
          const isOvertime = minsElapsed >= estMins;
          const isEditingThis = editingTaskId === item.id;
          const isBeingDragged = draggedIndex === index;
          
          if (isEditingThis) {
            return (
              <form key={item.id} onSubmit={(e) => handleSaveEdit(e, item)} className="floor-add-form" style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }}>
                <div className="form-input-group">
                  <label className="form-label">EDIT TASK TITLE</label>
                  <input
                    type="text"
                    className="input-field input-full-width"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="form-input-group">
                  <label className="form-label">SUBTEXT (Optional)</label>
                  <textarea
                    className="input-field input-full-width"
                    value={editSubtitle}
                    onChange={(e) => setEditSubtitle(e.target.value)}
                    rows={3}
                    style={{
                      fontFamily: 'inherit',
                      resize: 'vertical',
                      minHeight: '75px',
                      overflowY: 'auto',
                      padding: '0.65rem 0.85rem'
                    }}
                  />
                </div>
                <div className="form-input-group">
                  <label className="form-label">ESTIMATED MINUTES</label>
                  <input
                    type="number"
                    className="input-field input-full-width"
                    value={editEstimatedMinutes}
                    onChange={(e) => setEditEstimatedMinutes(e.target.value)}
                    min="1"
                    required
                  />
                </div>
                <div className="form-actions-right">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingTaskId(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary-sm">
                    <Check size={16} /> Save Changes
                  </button>
                </div>
              </form>
            );
          }

          return (
            <div
              key={item.id}
              className={`floor-item ${item.completed ? 'completed' : ''}`}
              draggable={!isEditingThis}
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              onClick={() => onToggleItem(item.id)}
              style={{
                ...(isTaskActive ? { border: '1px solid #15803D', backgroundColor: '#F0FDF4' } : {}),
                ...(isBeingDragged ? { opacity: 0.4, border: '2px dashed #15803D', backgroundColor: '#DCFCE7' } : {}),
                cursor: 'grab'
              }}
            >
              {/* Drag Grip Handle */}
              {onReorderItems && floorItems.length > 1 && (
                <div
                  style={{
                    color: '#94A3B8',
                    display: 'flex',
                    alignItems: 'center',
                    marginRight: '2px',
                    cursor: 'grab'
                  }}
                  title="Drag to reorder task"
                  onClick={(e) => e.stopPropagation()}
                >
                  <GripVertical size={18} />
                </div>
              )}

              <div className={`custom-checkbox ${item.completed ? 'checked' : ''}`}>
                {item.completed && <Check size={14} strokeWidth={3} />}
              </div>

              <div className="floor-item-content">
                <div className="floor-item-title" style={{ textDecoration: item.skipped ? 'line-through' : 'none', opacity: item.skipped ? 0.65 : 1 }}>
                  {item.title} {item.skipped && <span style={{ fontSize: '0.72rem', color: '#EA580C', fontWeight: '800', backgroundColor: '#FFEDD5', padding: '0.15rem 0.45rem', borderRadius: '4px', textDecoration: 'none', marginLeft: '6px' }}>Skipped</span>}
                </div>
                {item.subtitle && <div className="floor-item-subtitle">{item.subtitle}</div>}
                <div style={{ fontSize: '0.78rem', color: isOvertime ? '#DC2626' : (isTaskActive ? '#15803D' : '#64748B'), marginTop: '4px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Timer size={12} /> {minsElapsed}m / {estMins}m {isOvertime && '(Overtime)'}
                </div>
              </div>

              {!item.completed && !item.skipped && (
                <button
                  type="button"
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem',
                    color: isTaskActive ? '#15803D' : '#94A3B8',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: '50%', backgroundColor: isTaskActive ? '#DCFCE7' : 'transparent'
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onStartTask) onStartTask(item.id);
                  }}
                  title={isTaskActive ? "Currently Tracking" : "Start Tracking Task"}
                >
                  {isTaskActive ? <Timer size={20} /> : <Play size={20} />}
                </button>
              )}

              <button
                type="button"
                className="btn-delete"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onUpdateItem) onUpdateItem({ ...item, skipped: !item.skipped });
                }}
                title={item.skipped ? "Unskip task" : "Skip task"}
                style={{ color: item.skipped ? '#EA580C' : '#64748B' }}
              >
                <FastForward size={15} />
              </button>

              <button
                type="button"
                className="btn-delete"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartEdit(item);
                }}
                title="Edit task"
                style={{ color: '#64748B' }}
              >
                <Pencil size={15} />
              </button>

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
          );
        })}
      </div>
    </div>
  );
}
