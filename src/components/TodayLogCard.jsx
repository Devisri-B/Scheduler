import React from 'react';
import { AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';

export default function TodayLogCard({ logs, onClearToday }) {
  return (
    <div className="card tl-log-card">
      <div className="card-header-row">
        <h2 className="card-title">TODAY'S LOG — THE HONEST RECORD</h2>
        {logs.length > 0 && (
          <button className="btn-text" onClick={onClearToday} title="Clear today's logs">
            <Trash2 size={15} /> Clear Today
          </button>
        )}
      </div>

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

                <div className="tl-log-details">
                  <span className="log-reason">{item.reason}</span>
                  {item.note && <span className="log-note"> — "{item.note}"</span>}
                </div>

                {isDrift && item.driftMinutes > 0 && (
                  <span className="tl-log-drift-badge">+{item.driftMinutes}m drift</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
