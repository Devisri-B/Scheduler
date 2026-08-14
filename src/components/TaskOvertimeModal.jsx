import React, { useState } from 'react';
import { AlertTriangle, Plus, CheckCircle } from 'lucide-react';

export default function TaskOvertimeModal({ isOpen, onClose, task, onAddMoreTime, onMarkComplete }) {
  const [addMins, setAddMins] = useState(15);

  if (!isOpen || !task) return null;

  return (
    <div
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        width: '100vw', height: '100vh',
        backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem', zIndex: 99999
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'relative', width: '100%', maxWidth: '420px',
          backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '2rem',
          boxShadow: '0 20px 50px rgba(0,0,0,0.22)', margin: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <AlertTriangle size={28} color="#DC2626" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, color: '#1E293B' }}>Time's Up!</h2>
        </div>

        <p style={{ fontSize: '0.95rem', color: '#475569', marginBottom: '1.5rem', lineHeight: '1.5' }}>
          You've reached your estimated time for:<br />
          <strong style={{ color: '#0F172A' }}>{task.title}</strong>
        </p>

        <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '800', letterSpacing: '0.05em', color: '#64748B', marginBottom: '0.5rem' }}>
            NEED MORE TIME? (MINUTES)
          </label>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
            {[5, 10, 15, 25].map(m => (
              <button
                key={m}
                type="button"
                style={{
                  flex: 1, padding: '0.5rem', borderRadius: '8px',
                  backgroundColor: addMins === m ? '#15803D' : '#FFFFFF',
                  color: addMins === m ? '#FFFFFF' : '#475569',
                  border: addMins === m ? '1px solid #15803D' : '1px solid #CBD5E1',
                  fontWeight: '700', cursor: 'pointer'
                }}
                onClick={() => setAddMins(m)}
              >
                +{m}m
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748B' }}>Or Custom:</span>
            <input
              type="number"
              min="1"
              max="180"
              value={addMins}
              onChange={(e) => setAddMins(Math.max(1, parseInt(e.target.value) || 1))}
              style={{
                width: '80px',
                padding: '0.4rem 0.6rem',
                borderRadius: '6px',
                border: '1px solid #15803D',
                fontWeight: '800',
                fontSize: '0.9rem',
                textAlign: 'center'
              }}
            />
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748B' }}>mins</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button
            type="button"
            style={{
              backgroundColor: '#15803D', color: '#FFFFFF', border: 'none',
              padding: '0.85rem', borderRadius: '10px', fontWeight: '800',
              fontSize: '1rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem'
            }}
            onClick={() => onAddMoreTime(addMins)}
          >
            <Plus size={18} /> Add {addMins} More Minutes
          </button>
          
          <button
            type="button"
            style={{
              backgroundColor: '#F8FAFC', color: '#1E293B', border: '1px solid #CBD5E1',
              padding: '0.85rem', borderRadius: '10px', fontWeight: '800',
              fontSize: '1rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem'
            }}
            onClick={onMarkComplete}
          >
            <CheckCircle size={18} /> Actually, I'm Done Now
          </button>
        </div>
      </div>
    </div>
  );
}
