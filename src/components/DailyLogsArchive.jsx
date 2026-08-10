import React, { useState } from 'react';
import { Calendar as CalendarIcon, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

export default function DailyLogsArchive({ historyData }) {
  const dates = Object.keys(historyData || {}).sort().reverse();
  const [selectedDate, setSelectedDate] = useState(dates[0] || new Date().toISOString().split('T')[0]);

  const selectedDay = (historyData && historyData[selectedDate]) || {
    date: selectedDate,
    minFocused: 0,
    pomodorosCompleted: 0,
    minDrifted: 0,
    driftsLogged: 0,
    floorCompletedCount: 0,
    floorTotalCount: 3,
    isFloorSuccess: false,
    logs: []
  };

  return (
    <div className="card" style={{ padding: '1.75rem' }}>
      <div className="card-header-row" style={{ marginBottom: '1rem' }}>
        <h2 className="card-title">DAILY LOGS ARCHIVE</h2>
      </div>

      {dates.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '3rem 1.5rem',
            backgroundColor: '#F8FAFC',
            border: '1px dashed #CBD5E1',
            borderRadius: '14px'
          }}
        >
          <CalendarIcon size={36} color="#94A3B8" style={{ marginBottom: '0.75rem' }} />
          <p style={{ fontSize: '1rem', fontWeight: '700', color: '#1E293B', margin: '0 0 0.35rem 0' }}>
            No Historical Day Records Yet
          </p>
          <p style={{ fontSize: '0.88rem', color: '#64748B', margin: 0 }}>
            Complete focus pomodoros or log drifts today to generate your first archive entries!
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Horizontal Date Selector Chip Bar */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.68rem',
                fontWeight: '800',
                letterSpacing: '0.08em',
                color: '#64748B',
                marginBottom: '0.5rem',
                textTransform: 'uppercase'
              }}
            >
              SELECT ARCHIVE DATE
            </label>
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                overflowX: 'auto',
                paddingBottom: '0.4rem',
                width: '100%'
              }}
            >
              {dates.map((dateStr) => {
                const dayObj = historyData[dateStr] || {};
                const isSelected = dateStr === selectedDate;
                const poms = dayObj.pomodorosCompleted || 0;
                const minF = dayObj.minFocused || 0;

                return (
                  <button
                    key={dateStr}
                    type="button"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      backgroundColor: isSelected ? '#15803D' : '#F8FAFC',
                      color: isSelected ? '#FFFFFF' : '#334155',
                      border: isSelected ? '1px solid #15803D' : '1px solid #E2E8F0',
                      borderRadius: '8px',
                      padding: '0.5rem 0.85rem',
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                      fontWeight: '700',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease'
                    }}
                    onClick={() => setSelectedDate(dateStr)}
                  >
                    <span>{dateStr}</span>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        opacity: isSelected ? 0.9 : 0.7,
                        backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : '#E2E8F0',
                        padding: '0.15rem 0.45rem',
                        borderRadius: '4px'
                      }}
                    >
                      {poms}🍅 · {minF}m
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Header & Floor Banner */}
          <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '800', margin: 0, color: '#1E293B' }}>
                RECORD FOR {selectedDay.date}
              </h3>
              {selectedDay.isFloorSuccess && (
                <span
                  style={{
                    backgroundColor: '#DCFCE7',
                    border: '1px solid #86EFAC',
                    color: '#15803D',
                    fontWeight: '800',
                    fontSize: '0.8rem',
                    padding: '0.3rem 0.7rem',
                    borderRadius: '999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <Sparkles size={14} /> Today's Floor Completed!
                </span>
              )}
            </div>

            {/* 4-Column Day Summary Metrics Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '0.85rem',
                width: '100%'
              }}
            >
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1rem 0.6rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#15803D', lineHeight: '1' }}>
                  {selectedDay.minFocused || 0}m
                </div>
                <div style={{ fontSize: '0.65rem', fontWeight: '800', color: '#64748B', marginTop: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  FOCUSED
                </div>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1rem 0.6rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#1E293B', lineHeight: '1' }}>
                  {selectedDay.pomodorosCompleted || 0}
                </div>
                <div style={{ fontSize: '0.65rem', fontWeight: '800', color: '#64748B', marginTop: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  POMODOROS
                </div>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1rem 0.6rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#C2410C', lineHeight: '1' }}>
                  {selectedDay.minDrifted || 0}m
                </div>
                <div style={{ fontSize: '0.65rem', fontWeight: '800', color: '#64748B', marginTop: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  DRIFTED
                </div>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1rem 0.6rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#1E293B', lineHeight: '1' }}>
                  {selectedDay.driftsLogged || 0}
                </div>
                <div style={{ fontSize: '0.65rem', fontWeight: '800', color: '#64748B', marginTop: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  DRIFTS
                </div>
              </div>
            </div>
          </div>

          {/* Honest Event Timeline Cards */}
          <div>
            <h4
              style={{
                fontSize: '0.78rem',
                fontWeight: '800',
                letterSpacing: '0.08em',
                color: '#64748B',
                textTransform: 'uppercase',
                marginBottom: '0.75rem'
              }}
            >
              HONEST EVENT TIMELINE
            </h4>

            {(!selectedDay.logs || selectedDay.logs.length === 0) ? (
              <p style={{ fontSize: '0.9rem', color: '#64748B', fontStyle: 'italic', margin: 0 }}>
                No activity logged for this day.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', width: '100%' }}>
                {selectedDay.logs.map((log, idx) => {
                  const isDrift = log.type === 'drift';
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: '0.85rem',
                        padding: '0.75rem 1rem',
                        backgroundColor: isDrift ? '#FFF7ED' : '#F8FAFC',
                        border: isDrift ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                        borderRadius: '10px',
                        width: '100%'
                      }}
                    >
                      {/* Timestamp Tag */}
                      <span
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: '700',
                          color: '#64748B',
                          minWidth: '68px',
                          flexShrink: 0
                        }}
                      >
                        {log.timestamp || 'Today'}
                      </span>

                      {/* Icon */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {isDrift ? (
                          <AlertCircle size={18} color="#C2410C" />
                        ) : (
                          <CheckCircle2 size={18} color="#15803D" />
                        )}
                      </div>

                      {/* Event Details */}
                      <div style={{ flex: 1, lineHeight: '1.35', fontSize: '0.9rem' }}>
                        <span style={{ fontWeight: '700', color: '#1E293B' }}>
                          {log.reason || log.title || 'Focus session'}
                        </span>
                        {log.note && (
                          <span style={{ color: '#475569', fontStyle: 'italic' }}>
                            {' '}— "{log.note}"
                          </span>
                        )}
                      </div>

                      {/* Drift Badge */}
                      {isDrift && log.driftMinutes > 0 && (
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: '800',
                            color: '#C2410C',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #FED7AA',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '6px',
                            flexShrink: 0
                          }}
                        >
                          +{log.driftMinutes}m drift
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
