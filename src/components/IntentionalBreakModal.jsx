import React, { useState, useEffect } from 'react';
import { Coffee, Wind, Eye, Droplet, Check, Play, Timer } from 'lucide-react';
import { playClickSound } from '../utils/audio';
import { playBreakCompleteSound } from '../utils/soundEngine';

export default function IntentionalBreakModal({ isOpen, onClose, onStartNextPomodoro }) {
  const [breakTimeLeft, setBreakTimeLeft] = useState(5 * 60); // 5 minutes
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setBreakTimeLeft(5 * 60);
      setIsPaused(false);
    }
  }, [isOpen]);

  useEffect(() => {
    let timer = null;
    if (isOpen && !isPaused && breakTimeLeft > 0) {
      timer = setInterval(() => {
        setBreakTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isOpen && breakTimeLeft === 0) {
      playBreakCompleteSound();
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isOpen, isPaused, breakTimeLeft]);

  if (!isOpen) return null;

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const breakTips = [
    { icon: <Wind size={20} className="text-emerald" />, title: '5 Deep Breaths', desc: 'Inhale for 4s, hold 4s, exhale 6s' },
    { icon: <Eye size={20} className="text-blue" />, title: 'Rest Your Eyes', desc: 'Look at a distance 20ft away for 20s' },
    { icon: <Droplet size={20} className="text-cyan" />, title: 'Hydrate', desc: 'Drink 1 glass of water now' },
    { icon: <Coffee size={20} className="text-orange" />, title: 'Stretch & Move', desc: 'Step away from your desk & stretch' }
  ];

  return (
    <div className="modal-overlay">
      <div className="modal-content card break-modal-card">
        <div className="break-modal-header">
          <Coffee size={28} className="text-emerald" />
          <div>
            <h2>INTENTIONAL 5-MINUTE BREAK</h2>
            <p className="break-subtext">Step away from the screen. Let your brain consolidate learning.</p>
          </div>
        </div>

        <div style={{
          backgroundColor: '#F0FDF4',
          border: '2px solid #BBF7D0',
          borderRadius: '16px',
          padding: '1.25rem 1.5rem',
          margin: '1.25rem 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(22, 101, 52, 0.08)'
        }}>
          <div style={{
            fontSize: '0.78rem',
            fontWeight: '800',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: '#166534',
            marginBottom: '0.4rem',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <Timer size={15} /> REMAINING REST TIME
          </div>

          <div style={{
            fontFamily: "'Outfit', monospace",
            fontSize: '3.5rem',
            fontWeight: '900',
            letterSpacing: '0.04em',
            color: '#15803D',
            lineHeight: 1,
            textShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}>
            {formatTime(breakTimeLeft)}
          </div>
        </div>

        <div className="break-activities-grid">
          {breakTips.map((tip, idx) => (
            <div key={idx} className="break-tip-card">
              <div className="tip-icon">{tip.icon}</div>
              <div>
                <div className="tip-title">{tip.title}</div>
                <div className="tip-desc">{tip.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="modal-actions break-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              playClickSound();
              onClose();
            }}
          >
            End Break Early
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              playClickSound();
              onClose();
              onStartNextPomodoro();
            }}
          >
            <Play size={18} fill="currentColor" />
            Start Next Pomodoro
          </button>
        </div>
      </div>
    </div>
  );
}
