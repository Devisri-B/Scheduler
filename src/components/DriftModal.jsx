import React, { useState, useEffect } from 'react';
import { AlertCircle, X, Check, Timer, Edit3, Play, Pause } from 'lucide-react';

const DRIFT_PRESETS = [
  'Re-planning / Overthinking',
  'Refine the app',
  'Social Media / Twitter / X',
  'Clear Downloads / Clean desk',
  'Post to channel / Messages',
  'Email / Notification',
  'Random Thought / Urge',
  'Phone check'
];

export default function DriftModal({ isOpen, onClose, onLogDrift }) {
  const [tab, setTab] = useState('stopwatch'); // 'stopwatch' | 'manual'
  const [selectedReason, setSelectedReason] = useState('');
  const [customNote, setCustomNote] = useState('');
  
  // Stopwatch State
  const [driftSeconds, setDriftSeconds] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(true);

  // Manual Duration State
  const [manualMinutes, setManualMinutes] = useState(3);

  const [customReason, setCustomReason] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDriftSeconds(0);
      setIsStopwatchRunning(true);
      setTab('stopwatch');
      setSelectedReason('');
      setCustomReason('');
      setCustomNote('');
    }
  }, [isOpen]);

  useEffect(() => {
    let timer = null;
    if (isOpen && tab === 'stopwatch' && isStopwatchRunning) {
      timer = setInterval(() => {
        setDriftSeconds((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isOpen, tab, isStopwatchRunning]);

  if (!isOpen) return null;

  const formatStopwatch = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getFinalReason = () => {
    if (selectedReason === 'CUSTOM') {
      return customReason.trim() || 'Custom Drift';
    }
    return selectedReason || customNote.trim() || 'Drift break';
  };

  const handleFinishStopwatch = () => {
    const finalDriftMins = Math.max(1, Math.round(driftSeconds / 60) || 1);
    const reasonText = getFinalReason();
    
    onLogDrift({
      type: 'drift',
      reason: reasonText,
      note: customNote.trim(),
      driftMinutes: finalDriftMins,
      driftSeconds: driftSeconds,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    onClose();
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const finalDriftMins = Math.max(1, parseInt(manualMinutes, 10) || 1);
    const reasonText = getFinalReason();

    onLogDrift({
      type: 'drift',
      reason: reasonText,
      note: customNote.trim(),
      driftMinutes: finalDriftMins,
      driftSeconds: finalDriftMins * 60,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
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
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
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
          position: 'relative',
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          padding: '2rem',
          boxShadow: '0 20px 50px rgba(0,0,0,0.22)',
          margin: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={22} color="#C2410C" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: '#1E293B' }}>
              Drift Tracker & Timer
            </h2>
          </div>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.9rem', color: '#64748B', marginBottom: '1.25rem', lineHeight: '1.45' }}>
          Track distraction duration in real time or log past drift time to sum total drifted minutes today.
        </p>

        {/* Tab Switcher */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            padding: '4px',
            marginBottom: '1.25rem'
          }}
        >
          <button
            type="button"
            style={{
              flex: 1,
              background: tab === 'stopwatch' ? '#FFFFFF' : 'none',
              border: 'none',
              padding: '0.65rem',
              fontSize: '0.88rem',
              fontWeight: '700',
              color: tab === 'stopwatch' ? '#C2410C' : '#64748B',
              borderRadius: '7px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              boxShadow: tab === 'stopwatch' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none'
            }}
            onClick={() => setTab('stopwatch')}
          >
            <Timer size={16} /> Live Stopwatch
          </button>

          <button
            type="button"
            style={{
              flex: 1,
              background: tab === 'manual' ? '#FFFFFF' : 'none',
              border: 'none',
              padding: '0.65rem',
              fontSize: '0.88rem',
              fontWeight: '700',
              color: tab === 'manual' ? '#C2410C' : '#64748B',
              borderRadius: '7px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              boxShadow: tab === 'manual' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none'
            }}
            onClick={() => setTab('manual')}
          >
            <Edit3 size={16} /> Manual Minutes
          </button>
        </div>

        {/* Tab 1: Centered Live Stopwatch Display */}
        {tab === 'stopwatch' && (
          <div
            style={{
              backgroundColor: '#FFF7ED',
              border: '1.5px dashed #FED7AA',
              borderRadius: '14px',
              padding: '1.5rem',
              textAlign: 'center',
              marginBottom: '1.25rem'
            }}
          >
            <div
              style={{
                fontSize: '3.5rem',
                fontWeight: '800',
                color: '#C2410C',
                lineHeight: '1',
                fontVariantNumeric: 'tabular-nums',
                marginBottom: '0.35rem'
              }}
            >
              {formatStopwatch(driftSeconds)}
            </div>

            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: '800',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#C2410C',
                marginBottom: '1rem'
              }}
            >
              LIVE DRIFT TIME
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  color: '#475569',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  padding: '0.55rem 1.1rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem'
                }}
                onClick={() => setIsStopwatchRunning(!isStopwatchRunning)}
              >
                {isStopwatchRunning ? <Pause size={14} /> : <Play size={14} />}
                {isStopwatchRunning ? 'Pause Stopwatch' : 'Resume Stopwatch'}
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Manual Minutes */}
        {tab === 'manual' && (
          <div
            style={{
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '1rem',
              marginBottom: '1.25rem'
            }}
          >
            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.08em', color: '#64748B', marginBottom: '0.4rem' }}>
              DRIFT DURATION (MINUTES)
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              {[1, 3, 5, 10, 15].map((m) => (
                <button
                  type="button"
                  key={m}
                  style={{
                    backgroundColor: manualMinutes === m ? '#15803D' : '#F8FAFC',
                    borderColor: manualMinutes === m ? '#15803D' : '#E2E8F0',
                    color: manualMinutes === m ? '#FFFFFF' : '#475569',
                    border: '1px solid',
                    borderRadius: '6px',
                    padding: '0.3rem 0.65rem',
                    fontSize: '0.82rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                  onClick={() => setManualMinutes(m)}
                >
                  +{m}m
                </button>
              ))}
              <input
                type="number"
                min="1"
                max="300"
                style={{ width: '70px', textAlign: 'center', padding: '0.4rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontWeight: '700' }}
                value={manualMinutes}
                onChange={(e) => setManualMinutes(Math.max(1, parseInt(e.target.value, 10) || 1))}
              />
            </div>
          </div>
        )}

        {/* Preset Category Options Grid */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.08em', color: '#64748B', marginBottom: '0.4rem' }}>
            WHAT PULLED YOU AWAY?
          </label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '0.6rem'
            }}
          >
            {DRIFT_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset}
                style={{
                  backgroundColor: selectedReason === preset ? '#FFF7ED' : '#FFFFFF',
                  border: selectedReason === preset ? '2px solid #C2410C' : '1px solid #E2E8F0',
                  color: selectedReason === preset ? '#C2410C' : '#1E293B',
                  fontWeight: selectedReason === preset ? '800' : '600',
                  borderRadius: '10px',
                  padding: '0.75rem 0.85rem',
                  fontSize: '0.88rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                onClick={() => setSelectedReason(preset)}
              >
                {preset}
              </button>
            ))}

            <button
              type="button"
              style={{
                backgroundColor: selectedReason === 'CUSTOM' ? '#FFF7ED' : '#FFFFFF',
                border: selectedReason === 'CUSTOM' ? '2px solid #C2410C' : '1px dashed #CBD5E1',
                color: selectedReason === 'CUSTOM' ? '#C2410C' : '#475569',
                fontWeight: selectedReason === 'CUSTOM' ? '800' : '600',
                borderRadius: '10px',
                padding: '0.75rem 0.85rem',
                fontSize: '0.88rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onClick={() => setSelectedReason('CUSTOM')}
            >
              ✏️ Custom Reason...
            </button>
          </div>

          {selectedReason === 'CUSTOM' && (
            <div style={{ marginTop: '0.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', color: '#C2410C', marginBottom: '0.25rem' }}>
                TYPE YOUR CUSTOM DRIFT REASON
              </label>
              <input
                type="text"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  fontSize: '0.92rem',
                  border: '2px solid #FED7AA',
                  borderRadius: '8px',
                  backgroundColor: '#FFF7ED',
                  color: '#1E293B',
                  fontWeight: '600',
                  boxSizing: 'border-box'
                }}
                placeholder='e.g. "YouTube rabbit hole", "Cooking snack", "Pet distraction"'
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                autoFocus
              />
            </div>
          )}
        </div>

        {/* Capture Thought Input */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.08em', color: '#64748B', marginBottom: '0.4rem' }}>
            CAPTURE THOUGHT FOR AFTER 6PM
          </label>
          <input
            type="text"
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              fontSize: '0.95rem',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              backgroundColor: '#F8FAFC',
              color: '#1E293B',
              fontFamily: 'inherit',
              display: 'block'
            }}
            placeholder='e.g. "Refine the app", "clear Downloads", "post to channel"'
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
          />
        </div>

        {/* Modal Actions */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '0.85rem',
            width: '100%'
          }}
        >
          <button
            type="button"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              color: '#475569',
              fontWeight: '700',
              padding: '0.75rem 1.25rem',
              borderRadius: '10px',
              fontSize: '0.9rem',
              cursor: 'pointer'
            }}
            onClick={onClose}
          >
            Cancel
          </button>

          {tab === 'stopwatch' ? (
            <button
              type="button"
              style={{
                backgroundColor: '#C2410C',
                border: 'none',
                color: '#FFFFFF',
                fontWeight: '700',
                padding: '0.75rem 1.35rem',
                borderRadius: '10px',
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              onClick={handleFinishStopwatch}
            >
              <Check size={18} />
              I'm Back! Save Drift & Focus
            </button>
          ) : (
            <button
              type="button"
              style={{
                backgroundColor: '#C2410C',
                border: 'none',
                color: '#FFFFFF',
                fontWeight: '700',
                padding: '0.75rem 1.35rem',
                borderRadius: '10px',
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              onClick={handleManualSubmit}
            >
              <Check size={18} />
              Log {manualMinutes}m Drift & Focus
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
