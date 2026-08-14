import React, { useState, useEffect } from 'react';
import { Edit3, X, Plus, Trash2, Check, Clock } from 'lucide-react';

export default function SchedulePlannerModal({
  isOpen,
  onClose,
  scheduleBlocks,
  onSaveSchedule
}) {
  const [blocks, setBlocks] = useState(() => {
    if (scheduleBlocks && scheduleBlocks.length > 0) {
      return scheduleBlocks.map((b) => {
        const parts = (b.time || '').split(/[-–—]/);
        return {
          ...b,
          startTime: parts[0]?.trim() || '08:00',
          endTime: parts[1]?.trim() || '09:00'
        };
      });
    }
    return [
      {
        id: `sched-${Date.now()}-1`,
        startTime: '08:30',
        endTime: '12:30',
        title: 'Morning Focus Block',
        subtitle: 'Core deep work & high-priority tasks'
      },
      {
        id: `sched-${Date.now()}-2`,
        startTime: '13:30',
        endTime: '17:30',
        title: 'Afternoon Focus Block',
        subtitle: 'Technical execution & development'
      }
    ];
  });

  useEffect(() => {
    if (isOpen) {
      if (scheduleBlocks && scheduleBlocks.length > 0) {
        setBlocks(
          scheduleBlocks.map((b) => {
            const parts = (b.time || '').split(/[-–—]/);
            return {
              ...b,
              startTime: parts[0]?.trim() || '08:00',
              endTime: parts[1]?.trim() || '09:00'
            };
          })
        );
      } else {
        setBlocks([
          {
            id: `sched-${Date.now()}-1`,
            startTime: '08:30',
            endTime: '12:30',
            title: 'Morning Focus Block',
            subtitle: 'Core deep work & high-priority tasks'
          },
          {
            id: `sched-${Date.now()}-2`,
            startTime: '13:30',
            endTime: '17:30',
            title: 'Afternoon Focus Block',
            subtitle: 'Technical execution & development'
          }
        ]);
      }
    }
  }, [isOpen, scheduleBlocks]);

  if (!isOpen) return null;

  const handleBlockChange = (id, field, value) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  const handleAddBlock = () => {
    const newId = `sched-${Date.now()}`;
    setBlocks((prev) => [
      ...prev,
      {
        id: newId,
        startTime: '14:00',
        endTime: '15:00',
        title: 'New Focus Block',
        subtitle: 'Target task details'
      }
    ]);
  };

  const handleDeleteBlock = (id) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const formattedBlocks = blocks.map((b) => ({
      id: b.id,
      time: `${b.startTime} – ${b.endTime}`,
      title: b.title.trim(),
      subtitle: b.subtitle.trim()
    }));
    onSaveSchedule(formattedBlocks);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content planner-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Edit3 className="text-primary-green" size={22} />
            <h2>MORNING SCHEDULE BUILDER</h2>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <p className="modal-subtext">
          Set your time slots, titles, and target details for the day before beginning your work.
        </p>

        <form onSubmit={handleSave}>
          <div className="planner-block-list">
            {blocks.map((block, idx) => (
              <div key={block.id} className="planner-block-card">
                <div className="planner-card-header">
                  <span className="planner-block-label">BLOCK #{idx + 1}</span>
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => handleDeleteBlock(block.id)}
                    title="Remove time block"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="planner-card-body">
                  {/* Start & End Time Input Row */}
                  <div className="planner-time-inputs-row">
                    <div className="time-field-wrap">
                      <label className="field-label-xs">START TIME</label>
                      <input
                        type="text"
                        className="input-field planner-time-input"
                        placeholder="08:00"
                        value={block.startTime}
                        onChange={(e) => handleBlockChange(block.id, 'startTime', e.target.value)}
                        required
                      />
                    </div>
                    <span className="time-dash">—</span>
                    <div className="time-field-wrap">
                      <label className="field-label-xs">END TIME</label>
                      <input
                        type="text"
                        className="input-field planner-time-input"
                        placeholder="08:30"
                        value={block.endTime}
                        onChange={(e) => handleBlockChange(block.id, 'endTime', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Task Title */}
                  <div className="form-input-group">
                    <label className="field-label-xs">SCHEDULE BLOCK TITLE</label>
                    <input
                      type="text"
                      className="input-field planner-title-input"
                      placeholder="e.g. Material A — concept"
                      value={block.title}
                      onChange={(e) => handleBlockChange(block.id, 'title', e.target.value)}
                      required
                    />
                  </div>

                  {/* Target Details */}
                  <div className="form-input-group">
                    <label className="field-label-xs">TARGET DETAILS / DESCRIPTION</label>
                    <input
                      type="text"
                      className="input-field planner-sub-input"
                      placeholder="e.g. Your prepared PDF + external resources"
                      value={block.subtitle}
                      onChange={(e) => handleBlockChange(block.id, 'subtitle', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="planner-actions-row">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddBlock}>
              <Plus size={16} /> Add Schedule Block
            </button>
          </div>

          <div className="modal-actions-row">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary-sm">
              <Check size={16} /> Save Daily Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
