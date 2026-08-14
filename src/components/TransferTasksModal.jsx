import React, { useState, useEffect } from 'react';
import { Clock, X, CheckSquare, Square, ArrowRight } from 'lucide-react';

export default function TransferTasksModal({ isOpen, onClose, unfinishedTasks, onConfirmTransfer }) {
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    if (isOpen && unfinishedTasks) {
      // By default, pre-select all unfinished tasks so user can uncheck any they don't want to move
      setSelectedIds(unfinishedTasks.map((t) => t.id));
    }
  }, [isOpen, unfinishedTasks]);

  if (!isOpen || !unfinishedTasks || unfinishedTasks.length === 0) return null;

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === unfinishedTasks.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(unfinishedTasks.map((t) => t.id));
    }
  };

  const handleConfirm = () => {
    const chosenTasks = unfinishedTasks.filter((t) => selectedIds.includes(t.id));
    onConfirmTransfer(chosenTasks);
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 99999
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          padding: '1.75rem',
          boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
          margin: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={22} color="#EA580C" />
            <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: '#1E293B' }}>
              SELECT TASKS TO MOVE TO TOMORROW
            </h2>
          </div>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' }}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.88rem', color: '#64748B', marginBottom: '1.25rem', lineHeight: '1.45' }}>
          Choose which specific unfinished tasks from today you want to transfer to tomorrow’s plan.
        </p>

        {/* Select All Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <button
            type="button"
            style={{
              background: 'none',
              border: 'none',
              color: '#EA580C',
              fontWeight: '700',
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
            onClick={handleSelectAll}
          >
            {selectedIds.length === unfinishedTasks.length ? <CheckSquare size={16} /> : <Square size={16} />}
            {selectedIds.length === unfinishedTasks.length ? 'Deselect All' : 'Select All'}
          </button>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748B' }}>
            {selectedIds.length} of {unfinishedTasks.length} selected
          </span>
        </div>

        {/* Tasks Selection List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '280px', overflowY: 'auto', marginBottom: '1.5rem' }}>
          {unfinishedTasks.map((task) => {
            const isSelected = selectedIds.includes(task.id);
            return (
              <div
                key={task.id}
                onClick={() => toggleSelect(task.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '10px',
                  backgroundColor: isSelected ? '#FFF7ED' : '#F8FAFC',
                  border: isSelected ? '2px solid #EA580C' : '1px solid #E2E8F0',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleSelect(task.id)}
                  style={{ width: '18px', height: '18px', accentColor: '#EA580C', cursor: 'pointer' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.92rem', fontWeight: '700', color: '#1E293B' }}>
                    {task.title}
                  </div>
                  {task.subtitle && (
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                      {task.subtitle}
                    </div>
                  )}
                </div>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#C2410C' }}>
                  {task.estimatedMinutes || 25}m
                </span>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button
            type="button"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              color: '#475569',
              fontWeight: '700',
              padding: '0.65rem 1.1rem',
              borderRadius: '10px',
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selectedIds.length === 0}
            style={{
              backgroundColor: selectedIds.length > 0 ? '#EA580C' : '#CBD5E1',
              border: 'none',
              color: '#FFFFFF',
              fontWeight: '800',
              padding: '0.65rem 1.35rem',
              borderRadius: '10px',
              fontSize: '0.88rem',
              cursor: selectedIds.length > 0 ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem'
            }}
            onClick={handleConfirm}
          >
            Transfer {selectedIds.length} Selected Task(s) <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
