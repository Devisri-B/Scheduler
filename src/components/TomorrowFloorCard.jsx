import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Clock, Calendar, ArrowLeft, CheckCircle2, Check } from 'lucide-react';

export default function TomorrowFloorCard({
  tomorrowFloorItems,
  onAddTomorrowItem,
  onUpdateTomorrowItem,
  onDeleteTomorrowItem,
  onMoveTomorrowItemToToday,
  onClearTomorrowItems
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [estMins, setEstMins] = useState('25');

  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editMins, setEditMins] = useState('25');

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTomorrowItem({
      id: `tomorrow-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      estimatedMinutes: parseInt(estMins, 10) || 25,
      completed: false,
      skipped: false,
      elapsedSeconds: 0
    });

    setTitle('');
    setSubtitle('');
    setEstMins('25');
    setIsAdding(false);
  };

  const handleStartEdit = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditSubtitle(task.subtitle || '');
    setEditMins((task.estimatedMinutes || 25).toString());
  };

  const handleSaveEdit = (taskId) => {
    if (!editTitle.trim()) return;
    onUpdateTomorrowItem(taskId, {
      title: editTitle.trim(),
      subtitle: editSubtitle.trim() || undefined,
      estimatedMinutes: parseInt(editMins, 10) || 25
    });
    setEditingTaskId(null);
  };

  const totalEstMins = tomorrowFloorItems.reduce((acc, item) => acc + (item.estimatedMinutes || 25), 0);
  const totalEstHours = (totalEstMins / 60).toFixed(1);

  return (
    <div className="card tomorrow-card" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="card-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ backgroundColor: '#EFF6FF', color: '#2563EB', padding: '0.5rem', borderRadius: '10px' }}>
            <Calendar size={22} />
          </div>
          <div>
            <h2 className="card-title" style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800' }}>
              TOMORROW'S FLOOR
            </h2>
            <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '500' }}>
              Plan ahead for a smooth, focused morning tomorrow
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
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
                padding: '0.4rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
              onClick={() => setIsAdding(true)}
            >
              <Plus size={16} /> Add Tomorrow Task
            </button>
          )}

          {tomorrowFloorItems.length > 0 && (
            <button
              type="button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: '#F8FAFC',
                border: '1px solid #CBD5E1',
                color: '#64748B',
                padding: '0.4rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
              onClick={onClearTomorrowItems}
            >
              <Trash2 size={14} /> Clear Plan
            </button>
          )}
        </div>
      </div>

      {/* Info Banner */}
      <div style={{
        backgroundColor: '#F0F9FF',
        border: '1px solid #BAE6FD',
        borderRadius: '12px',
        padding: '0.85rem 1.1rem',
        margin: '1.25rem 0',
        display: 'flex',
        alignItems: 'center',
        justify: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <CheckCircle2 size={18} color="#0284C7" />
          <span style={{ fontSize: '0.88rem', color: '#0369A1', fontWeight: '600' }}>
            {tomorrowFloorItems.length === 0
              ? 'No tasks planned for tomorrow yet. Add tasks or defer today\'s unfinished items here!'
              : `${tomorrowFloorItems.length} task(s) planned for tomorrow (~${totalEstHours}h total estimated time)`}
          </span>
        </div>
        <span style={{ fontSize: '0.8rem', color: '#0284C7', fontWeight: '700', backgroundColor: '#E0F2FE', padding: '0.25rem 0.65rem', borderRadius: '999px' }}>
          Auto-moves to Today's Floor tomorrow 🌅
        </span>
      </div>

      {/* Add Tomorrow Task Form */}
      {isAdding && (
        <form onSubmit={handleAddSubmit} className="floor-add-form" style={{ backgroundColor: '#F8FAFC', padding: '1.25rem', borderRadius: '14px', marginBottom: '1.25rem', border: '1px solid #E2E8F0' }}>
          <h4 style={{ margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: '800', color: '#1E293B' }}>
            ➕ Plan a New Task for Tomorrow
          </h4>

          <div className="form-input-group" style={{ marginBottom: '1rem' }}>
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

          <div className="form-input-group" style={{ marginBottom: '1rem' }}>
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

          <div className="form-input-group" style={{ marginBottom: '1rem' }}>
            <label className="form-label">ESTIMATED MINUTES (TOTAL TIME)</label>
            <input
              type="number"
              className="input-field input-full-width"
              placeholder="25"
              value={estMins}
              onChange={(e) => setEstMins(e.target.value)}
              min="1"
              max="480"
              required
            />
          </div>

          <div className="form-actions-right" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsAdding(false);
                setTitle('');
                setSubtitle('');
                setEstMins('25');
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary-sm" style={{ backgroundColor: '#0284C7' }}>
              <Check size={16} /> Save Tomorrow Task
            </button>
          </div>
        </form>
      )}

      {/* Task List */}
      {tomorrowFloorItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#94A3B8' }}>
          <Calendar size={40} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <p style={{ margin: 0, fontWeight: '600', fontSize: '0.95rem' }}>Tomorrow's Floor is empty</p>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.82rem' }}>
            Click "Add Tomorrow Task" above or defer unfinished tasks from Today's Floor!
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {tomorrowFloorItems.map((item, idx) => {
            const isEditing = editingTaskId === item.id;

            return (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '1rem 1.1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justify: 'space-between',
                  gap: '1rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                }}
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSaveEdit(item.id);
                    }}
                    style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
                  >
                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B' }}>EDIT TASK TITLE</label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', marginTop: '0.2rem' }}
                        required
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B' }}>TASK DETAILS / SUBTEXT (Optional)</label>
                      <textarea
                        value={editSubtitle}
                        onChange={(e) => setEditSubtitle(e.target.value)}
                        rows={3}
                        style={{
                          width: '100%',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '8px',
                          border: '1px solid #CBD5E1',
                          marginTop: '0.2rem',
                          fontFamily: 'inherit',
                          resize: 'vertical',
                          minHeight: '75px',
                          overflowY: 'auto'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B' }}>ESTIMATED MINUTES</label>
                      <input
                        type="number"
                        value={editMins}
                        onChange={(e) => setEditMins(e.target.value)}
                        style={{ width: '100px', padding: '0.5rem', borderRadius: '8px', border: '1px solid #CBD5E1', marginTop: '0.2rem' }}
                        min="1"
                        required
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => setEditingTaskId(null)}
                        style={{ backgroundColor: '#E2E8F0', color: '#475569', border: 'none', padding: '0.4rem 0.85rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        style={{ backgroundColor: '#16A34A', color: '#FFF', border: 'none', padding: '0.4rem 0.85rem', borderRadius: '6px', fontWeight: '700', cursor: 'pointer' }}
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: 1 }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#64748B', width: '24px', paddingTop: '2px' }}>
                        #{idx + 1}
                      </span>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: '#1E293B' }}>
                          {item.title}
                        </h4>
                        {item.subtitle && (
                          <div style={{ fontSize: '0.82rem', color: '#475569', fontWeight: '500', marginTop: '0.2rem', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', color: '#64748B', fontWeight: '600' }}>
                        <Clock size={14} />
                        <span>{item.estimatedMinutes || 25} mins</span>
                      </div>

                      {/* Move to Today Immediately Button */}
                      <button
                        type="button"
                        onClick={() => onMoveTomorrowItemToToday(item.id)}
                        style={{
                          backgroundColor: '#F0FDF4',
                          border: '1px solid #BBF7D0',
                          color: '#15803D',
                          padding: '0.35rem 0.65rem',
                          borderRadius: '8px',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem'
                        }}
                        title="Move this task to Today's Floor now"
                      >
                        <ArrowLeft size={13} /> Move to Today
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '0.3rem' }}
                        title="Edit task"
                      >
                        <Edit2 size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteTomorrowItem(item.id)}
                        style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '0.3rem' }}
                        title="Delete task"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
