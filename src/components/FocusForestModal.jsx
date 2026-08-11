import React, { useState } from 'react';
import { Trees, X, Sparkles, Sprout, CheckCircle2, ChevronRight } from 'lucide-react';

const TREE_SPECIES = [
  { name: 'Mighty Oak', emoji: '🌳', reqPoms: 1 },
  { name: 'Evergreen Pine', emoji: '🌲', reqPoms: 1 },
  { name: 'Tropical Palm', emoji: '🌴', reqPoms: 1 },
  { name: 'Holiday Fir', emoji: '🎄', reqPoms: 1 },
  { name: 'Cherry Blossom', emoji: '🌸', reqPoms: 2 },
  { name: 'Golden Maple', emoji: '🍁', reqPoms: 2 }
];

export default function FocusForestModal({
  isOpen,
  onClose,
  pomodorosCompleted,
  minFocused,
  driftsLogged,
  selectedFocusDuration,
  timeLeft,
  isRunning,
  timerMode
}) {
  const [selectedSpecies, setSelectedSpecies] = useState('🌳');

  if (!isOpen) return null;

  // Calculate tree growth stage details
  let stageName = 'Seed Planted';
  let currentEmoji = '🌰';
  let levelNum = Math.floor(pomodorosCompleted);
  
  if (pomodorosCompleted === 0) {
    stageName = 'Seed Planted in Soil';
    currentEmoji = '🌰';
  } else if (pomodorosCompleted === 1) {
    stageName = 'Fresh Sprout';
    currentEmoji = '🌱';
  } else if (pomodorosCompleted === 2) {
    stageName = 'Growing Sapling';
    currentEmoji = '🌿';
  } else if (pomodorosCompleted === 3) {
    stageName = 'Flourishing Young Tree';
    currentEmoji = '🪴';
  } else {
    stageName = 'Mighty Mature Tree';
    currentEmoji = '🌳';
  }

  if (driftsLogged > 0 && pomodorosCompleted === 0) {
    stageName = 'Wilted by Distraction';
    currentEmoji = '🥀';
  }

  // Active timer progress toward current pomodoro (single line progress bar)
  const currentPomSecs = timerMode === 'focus' ? (selectedFocusDuration - timeLeft) : selectedFocusDuration;
  const pomProgressPct = isRunning && timerMode === 'focus' 
    ? Math.min(100, Math.max(0, Math.round((currentPomSecs / selectedFocusDuration) * 100)))
    : (pomodorosCompleted > 0 ? 100 : 0);

  // Forest Plot Grid: 16 land slots (4x4)
  const totalLandSlots = 16;
  const grownTreesCount = Math.min(totalLandSlots, pomodorosCompleted);
  const barrenLandCount = totalLandSlots - grownTreesCount;

  return (
    <div
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        width: '100vw', height: '100vh',
        backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(5px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem', zIndex: 99999
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'relative', width: '100%', maxWidth: '560px', maxHeight: '90vh',
          overflowY: 'auto', backgroundColor: '#FFFFFF', borderRadius: '20px',
          padding: '2rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          margin: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ backgroundColor: '#DCFCE7', padding: '0.5rem', borderRadius: '10px', color: '#15803D', display: 'flex' }}>
              <Trees size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: '800', margin: 0, color: '#1E293B' }}>
                Your Focus Forest Land
              </h2>
              <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '600' }}>
                Transform barren land into a lush forest through deep focus.
              </span>
            </div>
          </div>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        {/* Level Growth Progress Banner & Single Line Diagram */}
        <div style={{
          backgroundColor: '#F0FDF4',
          border: '1px solid #BBF7D0',
          borderRadius: '14px',
          padding: '1.1rem 1.25rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.8rem', lineHeight: 1 }}>{currentEmoji}</span>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#166534' }}>
                  Growth Level {levelNum}: {stageName}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#15803D', fontWeight: '600' }}>
                  {grownTreesCount} Trees Planted · {minFocused} mins Total Focus
                </div>
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: '900', color: '#15803D', backgroundColor: '#FFFFFF', padding: '0.35rem 0.75rem', borderRadius: '8px', border: '1px solid #86EFAC' }}>
              {pomProgressPct}% Progress
            </span>
          </div>

          {/* Single Line Diagram Progress Bar */}
          <div style={{ marginTop: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', fontWeight: '800', color: '#166534', marginBottom: '0.35rem', letterSpacing: '0.04em' }}>
              <span>🌰 SEED</span>
              <span>🌱 SPROUT</span>
              <span>🌿 SAPLING</span>
              <span>🌳 MATURE TREE</span>
            </div>

            <div style={{ width: '100%', height: '10px', backgroundColor: '#DCFCE7', borderRadius: '999px', overflow: 'hidden', border: '1px solid #86EFAC' }}>
              <div style={{
                width: `${Math.max(5, pomProgressPct)}%`,
                height: '100%',
                backgroundColor: '#16A34A',
                borderRadius: '999px',
                transition: 'width 0.4s ease'
              }} />
            </div>
          </div>
        </div>

        {/* Barren Area vs Planted Forest Grid */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h4 style={{ fontSize: '0.82rem', fontWeight: '800', color: '#475569', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              PARCEL PLOT (16 LAND SLOTS)
            </h4>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B' }}>
              {grownTreesCount} Reclaimed / {barrenLandCount} Barren
            </span>
          </div>

          {/* 4x4 Soil Plot Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '0.65rem',
            backgroundColor: '#FEF3C7',
            border: '2px solid #FDE68A',
            borderRadius: '16px',
            padding: '1rem'
          }}>
            {Array.from({ length: totalLandSlots }).map((_, idx) => {
              const isOccupied = idx < grownTreesCount;
              return (
                <div
                  key={idx}
                  style={{
                    aspectRatio: '1',
                    backgroundColor: isOccupied ? '#DCFCE7' : '#F59E0B15',
                    border: isOccupied ? '2px solid #86EFAC' : '1px dashed #D97706',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0.4rem',
                    transition: 'all 0.2s ease',
                    boxShadow: isOccupied ? '0 4px 10px rgba(22, 163, 74, 0.15)' : 'none'
                  }}
                  title={isOccupied ? `Planted Tree Plot #${idx + 1}` : `Barren Soil Plot #${idx + 1}`}
                >
                  <span style={{ fontSize: '1.8rem', filter: isOccupied ? 'none' : 'grayscale(100%) opacity(0.35)' }}>
                    {isOccupied ? (idx % 2 === 0 ? '🌳' : '🌲') : '🏜️'}
                  </span>
                  <span style={{ fontSize: '0.62rem', fontWeight: '800', color: isOccupied ? '#15803D' : '#92400E', marginTop: '2px' }}>
                    {isOccupied ? `Plot #${idx + 1}` : `Barren`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Species Selector & Plant Button */}
        <div style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: '14px',
          padding: '1.1rem'
        }}>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '800', color: '#64748B', letterSpacing: '0.05em', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
            SELECT TREE SPECIES TO PLANT NEXT
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
            {TREE_SPECIES.map((spec) => (
              <button
                key={spec.name}
                type="button"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: selectedSpecies === spec.emoji ? '#DCFCE7' : '#FFFFFF',
                  border: selectedSpecies === spec.emoji ? '2px solid #16A34A' : '1px solid #CBD5E1',
                  color: selectedSpecies === spec.emoji ? '#15803D' : '#334155',
                  fontWeight: selectedSpecies === spec.emoji ? '800' : '600',
                  padding: '0.5rem 0.6rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.8rem'
                }}
                onClick={() => setSelectedSpecies(spec.emoji)}
              >
                <span style={{ fontSize: '1.2rem' }}>{spec.emoji}</span>
                <span>{spec.name}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            style={{
              width: '100%',
              backgroundColor: '#15803D',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              padding: '0.85rem',
              fontWeight: '800',
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
            onClick={onClose}
          >
            <Sprout size={18} /> Close & Continue Focus Sessions
          </button>
        </div>
      </div>
    </div>
  );
}
