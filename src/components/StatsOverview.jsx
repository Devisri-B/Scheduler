import React from 'react';

export default function StatsOverview({
  minFocused,
  pomodorosCompleted,
  minDrifted,
  driftsLogged
}) {
  const hoursFocused = (minFocused / 60).toFixed(1);
  const hoursDrifted = (minDrifted / 60).toFixed(1);
  const totalTime = minFocused + minDrifted;
  
  const efficiencyScore = totalTime > 0 
    ? Math.round((minFocused / totalTime) * 100) 
    : 100;

  return (
    <div className="so-stats-container">
      <div className="so-stats-grid-4">
        <div className="card so-stat-card">
          <div className="stat-value text-success">{hoursFocused}h</div>
          <div className="stat-label">MIN FOCUSED</div>
        </div>

        <div className="card so-stat-card">
          <div className="stat-value">{pomodorosCompleted}</div>
          <div className="stat-label">POMODOROS</div>
        </div>

        <div className="card so-stat-card">
          <div className="stat-value text-drift">{hoursDrifted}h</div>
          <div className="stat-label">MIN DRIFTED</div>
        </div>

        <div className="card so-stat-card">
          <div className="stat-value">{driftsLogged}</div>
          <div className="stat-label">DRIFTS LOGGED</div>
        </div>
      </div>

      <div className="card so-ratio-bar-wrap">
        <div className="so-ratio-header">
          <span className="so-ratio-title">FOCUS EFFICIENCY SCORE</span>
          <span className="so-ratio-value">{efficiencyScore}%</span>
        </div>
        <div className="ratio-track">
          <div className="ratio-fill" style={{ width: `${efficiencyScore}%` }} />
        </div>
      </div>
    </div>
  );
}
