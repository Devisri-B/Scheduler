import React from 'react';
import { Droplet, RotateCcw, Plus } from 'lucide-react';

export default function HydrationWidget({ waterGlasses, onLogGlass, onResetWater }) {
  const goal = 8;
  const percent = Math.min(100, Math.round((waterGlasses / goal) * 100));

  return (
    <div className="card hw-hydration-card">
      <div className="card-header-row">
        <div className="hydration-title-wrap">
          <Droplet size={20} color="#06B6D4" fill="#ECFEFF" />
          <h2 className="card-title text-cyan">HYDRATION TRACKER</h2>
        </div>
        <button
          className="btn-text"
          onClick={onResetWater}
          title="Reset today's water count"
        >
          <RotateCcw size={15} /> Reset
        </button>
      </div>

      {/* 8 Water Glass Icons Row */}
      <div className="hw-water-glasses-row">
        {Array.from({ length: goal }).map((_, idx) => {
          const isFilled = idx < waterGlasses;
          return (
            <div
              key={idx}
              className={`hw-glass-icon ${isFilled ? 'filled' : 'empty'}`}
              onClick={onLogGlass}
              title={`Glass ${idx + 1}`}
            >
              <Droplet
                size={26}
                color={isFilled ? '#06B6D4' : '#CBD5E1'}
                fill={isFilled ? '#06B6D4' : '#F8FAFC'}
              />
            </div>
          );
        })}
      </div>

      {/* Progress Info & Bar */}
      <div className="hw-progress-wrap">
        <div className="hw-info-row">
          <span className="water-count-text">{waterGlasses} / {goal} Glasses</span>
          <span className="water-percent">{percent}% Daily Goal</span>
        </div>
        <div className="water-track">
          <div className="water-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {/* Action Button */}
      <button type="button" className="btn hw-btn-water" onClick={onLogGlass}>
        <Plus size={18} /> Drink Water (+1 Glass 💧)
      </button>
    </div>
  );
}
