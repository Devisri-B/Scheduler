import React from 'react';
import { AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';

export default function TodayLogCard({ logs, onClearToday, onDeleteLogItem }) {
  // Calculate Drift breakdown per category for today
  const driftMap = {};
  let totalDriftMins = 0;

  logs.forEach((item) => {
    if (item.type === 'drift') {
      const reason = item.reason || 'Uncategorized';
      const mins = item.driftMinutes || 1;
      driftMap[reason] = (driftMap[reason] || 0) + mins;
      totalDriftMins += mins;
    }
  });

  const sortedDrifts = Object.entries(driftMap).sort((a, b) => b[1] - a[1]);
  const topDrift = sortedDrifts.length > 0 ? sortedDrifts[0] : null;

  return (
    <div className="card tl-log-card">
      <div className="card-header-row">
        <h2 className="card-title">TODAY'S LOG — THE HONEST RECORD</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {logs.length > 0 && (
            <button className="btn-text" onClick={onClearToday} title="Clear today's logs">
              <Trash2 size={15} /> Clear Today Logs
            </button>
          )}
        </div>
      </div>

      {sortedDrifts.length > 0 && (
        <div style={{
          backgroundColor: '#FFF7ED',
          border: '1px solid #FED7AA',
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#C2410C', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              🚨 TODAY'S DRIFT ANALYSIS ({totalDriftMins}m TOTAL DRIFTED)
            </div>
            {topDrift && (
              <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#9A3412', backgroundColor: '#FFEDD5', padding: '0.25rem 0.6rem', borderRadius: '6px' }}>
                Top: <strong>{topDrift[0]}</strong> ({topDrift[1]}m)
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {sortedDrifts.map(([reason, mins]) => {
              const pct = Math.round((mins / totalDriftMins) * 100);
              return (
                <div key={reason}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: '700', color: '#431407', marginBottom: '0.2rem' }}>
                    <span>{reason}</span>
                    <span>{mins}m ({pct}%)</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: '#FFEDD5', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', backgroundColor: '#EA580C', borderRadius: '999px', transition: 'width 0.3s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {logs.length === 0 ? (
        <p className="empty-log-text">No activity logged today yet. Start a Pomodoro or log a drift!</p>
      ) : (
        <div className="tl-log-list">
          {logs.map((item, index) => {
            const isDrift = item.type === 'drift';
            return (
              <div key={index} className={`tl-log-entry ${isDrift ? 'tl-drift' : 'tl-success'}`}>
                <span className="tl-log-time">{item.timestamp}</span>
                
                <div className="tl-log-icon-wrap">
                  {isDrift ? (
                    <AlertCircle size={18} className="text-drift" />
                  ) : (
                    <CheckCircle2 size={18} className="text-success" />
                  )}
                </div>

                <div className="tl-log-details" style={{ flex: 1 }}>
                  <span className="log-reason">{item.reason}</span>
                  {item.note && <span className="log-note"> — "{item.note}"</span>}
                </div>

                {isDrift && item.driftMinutes > 0 && (
                  <span className="tl-log-drift-badge">+{item.driftMinutes}m drift</span>
                )}

                {onDeleteLogItem && (
                  <button
                    type="button"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
                      color: '#94A3B8', marginLeft: '8px', display: 'inline-flex', alignItems: 'center'
                    }}
                    onClick={() => onDeleteLogItem(index)}
                    title="Delete log entry"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
