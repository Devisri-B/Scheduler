import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

import { getLocalDateString, calculateStreak } from '../utils/historyStorage';

export default function DailyLogsArchive({ historyData }) {
  const dates = Object.keys(historyData || {}).sort().reverse();
  const [selectedDate, setSelectedDate] = useState(dates[0] || getLocalDateString());
  const streakInfo = calculateStreak(historyData || {});

  useEffect(() => {
    if (dates.length > 0 && !dates.includes(selectedDate)) {
      setSelectedDate(dates[0]);
    }
  }, [dates, selectedDate]);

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

  // Generate 14-day Focus Hour Streak breakdown
  const streakDays = [];
  const todayDate = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(todayDate);
    d.setDate(d.getDate() - i);
    const dateStr = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const dayObj = (historyData && historyData[dateStr]) || {};
    const minF = dayObj.minFocused || 0;
    const hoursF = (minF / 60).toFixed(1);
    
    const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
    const dayNum = d.getDate();
    const shortLabel = `${monthShort} ${dayNum}`;

    streakDays.push({
      dateStr,
      shortLabel,
      minF,
      hoursF,
      isToday: dateStr === getLocalDateString()
    });
  }

  return (
    <div className="card" style={{ padding: '1.75rem' }}>
      <div className="card-header-row" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h2 className="card-title">DAILY LOGS ARCHIVE</h2>
        
        {/* Gamification Badge: Streak */}
        <div style={{
          backgroundColor: '#FFF7ED',
          border: '1px solid #FED7AA',
          color: '#C2410C',
          padding: '0.4rem 0.85rem',
          borderRadius: '999px',
          fontWeight: '800',
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem'
        }}>
          🔥 {streakInfo.currentStreak} Day Focus Streak
        </div>
      </div>

      {/* Daily Focus Hours & Streak Tracker (Last 14 Days) */}
      <div style={{
        backgroundColor: '#F8FAFC',
        border: '1px solid #E2E8F0',
        borderRadius: '14px',
        padding: '1.25rem',
        marginBottom: '1.75rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: '#1E293B', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              DAILY FOCUS HOURS & STREAK (LAST 14 DAYS)
            </h4>
            <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0.25rem 0 0 0' }}>
              Daily hours breakdown. Complete at least 25m/1 Pomodoro to maintain your daily streak!
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#15803D', backgroundColor: '#DCFCE7', padding: '0.3rem 0.65rem', borderRadius: '6px' }}>
              🔥 {streakInfo.currentStreak} Active Streak
            </span>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#475569', backgroundColor: '#E2E8F0', padding: '0.3rem 0.65rem', borderRadius: '6px' }}>
              ⚡ {streakInfo.maxStreak} Max Record
            </span>
          </div>
        </div>

        {/* 14-Day Visual Hour Bars */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(14, 1fr)',
          gap: '0.35rem',
          alignItems: 'flex-end',
          height: '110px',
          paddingTop: '1.25rem',
          borderBottom: '1px solid #CBD5E1'
        }}>
          {streakDays.map((d) => {
            const hNum = parseFloat(d.hoursF);
            // Height scaled up to 4 hours max (100%)
            const barHeightPct = Math.min(100, Math.max(8, (hNum / 4) * 100));
            const isFocusActive = hNum > 0;

            return (
              <div key={d.dateStr} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ fontSize: '0.65rem', fontWeight: '800', color: isFocusActive ? '#15803D' : '#94A3B8', marginBottom: '4px' }}>
                  {hNum > 0 ? `${d.hoursF}h` : '0'}
                </div>
                <div
                  title={`${d.dateStr}: ${d.hoursF} focus hours (${d.minF} mins)`}
                  style={{
                    width: '100%',
                    maxWidth: '26px',
                    height: `${barHeightPct}%`,
                    backgroundColor: d.isToday 
                      ? '#15803D' 
                      : (hNum >= 2 ? '#22C55E' : (hNum > 0 ? '#86EFAC' : '#E2E8F0')),
                    borderRadius: '5px 5px 0 0',
                    border: d.isToday ? '2px solid #0F172A' : 'none',
                    boxSizing: 'border-box',
                    transition: 'height 0.3s ease'
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Date Labels below bars */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(14, 1fr)',
          gap: '0.35rem',
          marginTop: '0.45rem',
          textAlign: 'center'
        }}>
          {streakDays.map((d) => (
            <div key={d.dateStr} style={{ fontSize: '0.62rem', fontWeight: d.isToday ? '800' : '600', color: d.isToday ? '#0F172A' : '#64748B' }}>
              {d.shortLabel.split(' ')[1]}
            </div>
          ))}
        </div>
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

          {/* Drift Category Breakdown Analysis for Selected Day */}
          {(() => {
            const dayLogs = selectedDay.logs || [];
            const driftMap = {};
            let totalDriftMins = 0;

            dayLogs.forEach((item) => {
              if (item.type === 'drift') {
                const reason = item.reason || 'Uncategorized';
                const mins = item.driftMinutes || 1;
                driftMap[reason] = (driftMap[reason] || 0) + mins;
                totalDriftMins += mins;
              }
            });

            const sortedDrifts = Object.entries(driftMap).sort((a, b) => b[1] - a[1]);
            const topDrift = sortedDrifts.length > 0 ? sortedDrifts[0] : null;

            if (sortedDrifts.length === 0) return null;

            return (
              <div style={{
                backgroundColor: '#FFF7ED',
                border: '1px solid #FED7AA',
                borderRadius: '14px',
                padding: '1.25rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <h4 style={{ fontSize: '0.82rem', fontWeight: '800', color: '#C2410C', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      🚨 DRIFT & DISTRACTION ANALYSIS ({totalDriftMins}m TOTAL)
                    </h4>
                    <p style={{ fontSize: '0.78rem', color: '#9A3412', margin: '0.2rem 0 0 0' }}>
                      Breakdown of what pulled you away and how much time each distraction took.
                    </p>
                  </div>
                  {topDrift && (
                    <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#9A3412', backgroundColor: '#FFEDD5', padding: '0.35rem 0.75rem', borderRadius: '8px' }}>
                      🏆 #1 Distraction: <strong>{topDrift[0]}</strong> ({topDrift[1]}m)
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {sortedDrifts.map(([reason, mins]) => {
                    const pct = Math.round((mins / totalDriftMins) * 100);
                    return (
                      <div key={reason}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '700', color: '#431407', marginBottom: '0.25rem' }}>
                          <span>{reason}</span>
                          <span>{mins} mins ({pct}%)</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', backgroundColor: '#FFEDD5', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', backgroundColor: '#EA580C', borderRadius: '999px', transition: 'width 0.3s ease' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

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
