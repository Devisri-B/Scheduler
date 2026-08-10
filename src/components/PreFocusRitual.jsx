import React from 'react';
import { CheckSquare, Smartphone, Layers, Droplet, Target, Check } from 'lucide-react';

export default function PreFocusRitual({ ritualState, onToggleRitual, allChecked }) {
  const readyCount = Object.values(ritualState).filter(Boolean).length;

  return (
    <div className="pfr-card">
      <div className="pfr-header">
        <div className="pfr-title-group">
          <CheckSquare size={16} className="text-primary-green" />
          <span className="pfr-title">PRE-FOCUS RITUAL ({readyCount}/4 READY)</span>
        </div>
        {allChecked && <span className="ready-badge">✨ Ready for Flow</span>}
      </div>

      <div className="pfr-grid">
        <div
          className={`pfr-item ${ritualState.phone ? 'checked' : ''}`}
          onClick={() => onToggleRitual('phone')}
        >
          <div className={`pfr-checkbox ${ritualState.phone ? 'checked' : ''}`}>
            {ritualState.phone && <Check size={12} strokeWidth={3} />}
          </div>
          <Smartphone size={16} className="pfr-icon" />
          <span className="pfr-label">Phone in another room</span>
        </div>

        <div
          className={`pfr-item ${ritualState.tabs ? 'checked' : ''}`}
          onClick={() => onToggleRitual('tabs')}
        >
          <div className={`pfr-checkbox ${ritualState.tabs ? 'checked' : ''}`}>
            {ritualState.tabs && <Check size={12} strokeWidth={3} />}
          </div>
          <Layers size={16} className="pfr-icon" />
          <span className="pfr-label">One tab, one doc open</span>
        </div>

        <div
          className={`pfr-item ${ritualState.water ? 'checked' : ''}`}
          onClick={() => onToggleRitual('water')}
        >
          <div className={`pfr-checkbox ${ritualState.water ? 'checked' : ''}`}>
            {ritualState.water && <Check size={12} strokeWidth={3} />}
          </div>
          <Droplet size={16} className="pfr-icon" />
          <span className="pfr-label">Water bottle filled</span>
        </div>

        <div
          className={`pfr-item ${ritualState.intent ? 'checked' : ''}`}
          onClick={() => onToggleRitual('intent')}
        >
          <div className={`pfr-checkbox ${ritualState.intent ? 'checked' : ''}`}>
            {ritualState.intent && <Check size={12} strokeWidth={3} />}
          </div>
          <Target size={16} className="pfr-icon" />
          <span className="pfr-label">Specific intent written</span>
        </div>
      </div>
    </div>
  );
}
