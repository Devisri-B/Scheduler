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
    <div className="so-stats-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      {/* 2x2 Grid for Side Panel Uniformity */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '0.75rem',
          width: '100%'
        }}
      >
        <div className="card" style={{ padding: '1.1rem 0.6rem', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
          <div className="stat-value text-success" style={{ fontSize: '1.6rem', fontWeight: '800', lineHeight: '1' }}>
            {hoursFocused}h
          </div>
          <div className="stat-label" style={{ fontSize: '0.65rem', fontWeight: '800', marginTop: '0.45rem', color: '#64748B', letterSpacing: '0.08em' }}>
            MIN FOCUSED
          </div>
        </div>

        <div className="card" style={{ padding: '1.1rem 0.6rem', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
          <div className="stat-value" style={{ fontSize: '1.6rem', fontWeight: '800', lineHeight: '1' }}>
            {pomodorosCompleted}
          </div>
          <div className="stat-label" style={{ fontSize: '0.65rem', fontWeight: '800', marginTop: '0.45rem', color: '#64748B', letterSpacing: '0.08em' }}>
            POMODOROS
          </div>
        </div>

        <div className="card" style={{ padding: '1.1rem 0.6rem', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
          <div className="stat-value text-drift" style={{ fontSize: '1.6rem', fontWeight: '800', lineHeight: '1', color: '#C2410C' }}>
            {hoursDrifted}h
          </div>
          <div className="stat-label" style={{ fontSize: '0.65rem', fontWeight: '800', marginTop: '0.45rem', color: '#64748B', letterSpacing: '0.08em' }}>
            MIN DRIFTED
          </div>
        </div>

        <div className="card" style={{ padding: '1.1rem 0.6rem', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
          <div className="stat-value" style={{ fontSize: '1.6rem', fontWeight: '800', lineHeight: '1' }}>
            {driftsLogged}
          </div>
          <div className="stat-label" style={{ fontSize: '0.65rem', fontWeight: '800', marginTop: '0.45rem', color: '#64748B', letterSpacing: '0.08em' }}>
            DRIFTS LOGGED
          </div>
        </div>
      </div>

      {/* Focus Efficiency Score Bar */}
      <div className="card" style={{ padding: '1.25rem', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.08em', color: '#64748B' }}>
            FOCUS EFFICIENCY SCORE
          </span>
          <span style={{ fontSize: '1rem', fontWeight: '800', color: '#15803D' }}>
            {efficiencyScore}%
          </span>
        </div>
        <div className="ratio-track" style={{ width: '100%', height: '10px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
          <div className="ratio-fill" style={{ width: `${efficiencyScore}%`, height: '100%', background: 'linear-gradient(90deg, #10B981, #15803D)', borderRadius: '999px' }} />
        </div>
      </div>
    </div>
  );
}
