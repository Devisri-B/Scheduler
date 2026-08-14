import React, { useState } from 'react';
import { Play, Pause, FastForward, Compass, Volume2, VolumeX, Maximize2, Inbox } from 'lucide-react';
import PreFocusRitual from './PreFocusRitual';

export default function ActiveFocusCard({
  activeBlock,
  currentTaskIntent,
  setCurrentTaskIntent,
  timeLeft,
  isRunning,
  timerMode,
  timerStatus,
  onStartPause,
  onSkipBreak,
  onOpenDriftModal,
  selectedFocusDuration,
  onChangeFocusDuration,
  isAmbientPlaying,
  onToggleAmbient,
  ambientType,
  onChangeAmbientType,
  onToggleZenMode,
  onOpenVault,
  vaultCount
}) {
  const [showNoiseMenu, setShowNoiseMenu] = useState(false);

  const [ritualState, setRitualState] = useState({
    phone: false,
    tabs: false,
    water: false,
    intent: false
  });

  const handleToggleRitual = (key) => {
    setRitualState((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const allChecked = Object.values(ritualState).every(Boolean);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const focusPresets = [15, 25, 45, 60];

  const ambientOptions = [
    { id: 'rain', label: '🌧️ Rain' },
    { id: 'rain_slow', label: '🌦️ Rain Slow' },
    { id: 'continuous_rain', label: '🌧️ Continuous Rain' },
    { id: 'heavy_rain', label: '🌧️ Heavy Rain' },
    { id: 'rain_thunder', label: '⛈️ Rain and Thunder' },
    { id: 'river_flow', label: '🏞️ River Flow' },
    { id: 'river_slow_flow', label: '💧 River Slow Flow' },
    { id: 'waves_air', label: '🌊 Waves and Air' }
  ];

  // Progress ring calculations
  const totalDuration = timerMode === 'focus' ? selectedFocusDuration : 5 * 60;
  const progressPercent = Math.max(0, Math.min(100, ((totalDuration - timeLeft) / totalDuration) * 100));

  return (
    <div className="card focus-card glass-card">
      <div className="focus-header">
        <div className="focus-top-bar">
          <span className="badge-tag">RIGHT NOW</span>
          <div className="top-bar-tools">
            <button
              className={`btn-icon-tool ${vaultCount > 0 ? 'highlight-vault' : ''}`}
              onClick={onOpenVault}
              title="After 6 PM Thought Vault"
            >
              <Inbox size={16} />
              <span className="tool-text">Vault ({vaultCount})</span>
            </button>

            {/* Ambient Sound Selector */}
            <div className="ambient-selector-wrap">
              <button
                className={`btn-icon-tool ${isAmbientPlaying ? 'active' : ''}`}
                onClick={() => setShowNoiseMenu(!showNoiseMenu)}
                title="Select White Noise Sound"
              >
                {isAmbientPlaying ? <Volume2 size={18} /> : <VolumeX size={18} />}
                <span className="tool-text">{isAmbientPlaying ? 'Sound On' : 'Noise'}</span>
              </button>

              {showNoiseMenu && (
                <div className="ambient-dropdown-menu card">
                  <div className="dropdown-header">
                    <span>SELECT WHITE NOISE</span>
                    <button
                      className="btn-icon-sm"
                      onClick={() => {
                        if (isAmbientPlaying) onToggleAmbient();
                        setShowNoiseMenu(false);
                      }}
                    >
                      {isAmbientPlaying ? 'Mute 🔇' : 'Close'}
                    </button>
                  </div>

                  <div className="noise-options-list">
                    {ambientOptions.map((opt) => (
                      <button
                        key={opt.id}
                        className={`noise-option-btn ${ambientType === opt.id && isAmbientPlaying ? 'active' : ''}`}
                        onClick={() => {
                          onChangeAmbientType(opt.id);
                          setShowNoiseMenu(false);
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              className="btn-icon-tool"
              onClick={onToggleZenMode}
              title="Toggle Zen Fullscreen Mode"
            >
              <Maximize2 size={16} />
              <span className="tool-text">Zen</span>
            </button>
          </div>
        </div>

        <h1 className="focus-title">{activeBlock?.title || 'Ready to Focus'}</h1>
        <p className="focus-subtitle">
          {activeBlock?.time || 'Plan your daily schedule to set active time blocks'}
        </p>
      </div>

      {/* Preset Duration Selector */}
      <div className="duration-preset-row">
        <span className="preset-label">SESSION LENGTH:</span>
        <div className="preset-chips">
          {focusPresets.map((mins) => (
            <button
              key={mins}
              disabled={isRunning}
              className={`chip-btn ${selectedFocusDuration === mins * 60 ? 'active' : ''}`}
              onClick={() => onChangeFocusDuration(mins * 60)}
            >
              {mins}m
            </button>
          ))}
        </div>
      </div>

      <div className="intent-box">
        <label className="intent-label">THIS POMODORO I AM DOING</label>
        <input
          type="text"
          className="intent-input"
          value={currentTaskIntent}
          onChange={(e) => {
            setCurrentTaskIntent(e.target.value);
            if (e.target.value.trim()) {
              setRitualState((p) => ({ ...p, intent: true }));
            }
          }}
          placeholder="e.g. Work on project, study chapter, review code..."
        />
      </div>

      {/* Pre-Focus Environment Ritual Checklist */}
      <PreFocusRitual
        ritualState={ritualState}
        onToggleRitual={handleToggleRitual}
        allChecked={allChecked}
      />

      <div className="timer-display-section">
        <div className="ring-timer-wrap">
          <svg className="timer-svg-ring" viewBox="0 0 100 100">
            <circle className="ring-bg" cx="50" cy="50" r="44" />
            <circle
              className="ring-progress"
              cx="50"
              cy="50"
              r="44"
              style={{
                strokeDasharray: 276,
                strokeDashoffset: 276 - (276 * progressPercent) / 100
              }}
            />
          </svg>
          <div className="ring-inner">
            <div className="timer-digits">{formatTime(timeLeft)}</div>
            <div className="timer-sublabel">
              {timerMode === 'focus' ? `FOCUS · ${Math.round(selectedFocusDuration / 60)} MIN` : 'BREAK · 5 MIN'}
            </div>
            <div className="timer-status">{timerStatus}</div>
          </div>
        </div>
      </div>

      <div className="timer-controls">
        <button
          className={`btn btn-primary btn-start ${isRunning ? 'running' : ''}`}
          onClick={onStartPause}
        >
          {isRunning ? (
            <>
              <Pause size={20} />
              {timerMode === 'break' ? 'Pause break' : 'Pause pomodoro'}
            </>
          ) : (
            <>
              <Play size={20} fill="currentColor" />
              {timerMode === 'break' ? 'Resume break' : 'Start pomodoro'}
            </>
          ) }
        </button>

        <div className="timer-secondary-row" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={onSkipBreak} title="Skip current break and return to focus">
            <FastForward size={16} />
            Skip break
          </button>
          <button className="btn btn-secondary" onClick={onOpenVault} title="Save thought for after 6 PM without drift penalty">
            <Inbox size={16} />
            Quick Vault
          </button>
          <button className="btn btn-drift" onClick={onOpenDriftModal} title="Log distraction drift">
            <Compass size={16} />
            I drifted
          </button>
        </div>
      </div>
    </div>
  );
}
