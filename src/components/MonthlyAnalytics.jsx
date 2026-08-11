import React, { useState } from 'react';
import { Flame, Award, Shield, Target, Info, Sparkles, Calendar as CalendarIcon, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { calculateMonthlyStats, calculateStreak } from '../utils/historyStorage';

export default function MonthlyAnalytics({ historyData }) {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-11
  const [selectedDayDetail, setSelectedDayDetail] = useState(null); // { day, dayStr, dayData }

  const todayStr = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const stats = calculateMonthlyStats(historyData, currentYear, currentMonth);
  const streaks = calculateStreak(historyData);

  // Generate days for Heatmap Calendar grid
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun

  const calendarDays = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dayStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    const dayData = historyData ? historyData[dayStr] : null;
    calendarDays.push({ day, dayStr, dayData });
  }

  // Calculate Badges Unlocked
  const totalLifetimePomodoros = Object.values(historyData || {}).reduce((sum, d) => sum + (d.pomodorosCompleted || 0), 0);
  const badges = [
    {
      id: 'streak-3',
      title: 'Focus Streak Starter',
      subtitle: '3 consecutive focus days',
      icon: <Flame color="#EA580C" size={24} />,
      unlocked: streaks.maxStreak >= 3
    },
    {
      id: 'floor-master',
      title: 'Floor Master',
      subtitle: 'Completed Today\'s Floor 5+ times',
      icon: <Shield color="#10B981" size={24} />,
      unlocked: stats.floorSuccessDays >= 5
    },
    {
      id: 'zero-drift',
      title: 'Zero Drift Champion',
      subtitle: 'Logged a full day with 100% Efficiency',
      icon: <Sparkles color="#F59E0B" size={24} />,
      unlocked: Object.values(historyData || {}).some(d => d.minFocused > 0 && d.minDrifted === 0)
    },
    {
      id: 'century',
      title: '100 Pomodoro Club',
      subtitle: 'Completed 100 lifetime pomodoros',
      icon: <Award color="#8B5CF6" size={24} />,
      unlocked: totalLifetimePomodoros >= 100
    }
  ];

  return (
    <div className="analytics-container flex-column gap-md">
      {/* 1. Monthly Overview Stats Card (TOP OF PAGE) */}
      <div className="card monthly-stats-card">
        <div className="card-header-row">
          <h2 className="card-title">
            MONTHLY PERFORMANCE — {monthNames[currentMonth].toUpperCase()} {currentYear}
          </h2>
          <div className="month-nav-btns">
            <button
              className="btn-chip"
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                padding: '0.3rem 0.65rem',
                fontSize: '0.82rem',
                fontWeight: '700',
                color: '#475569',
                cursor: 'pointer',
                marginRight: '0.4rem'
              }}
              onClick={() => {
                if (currentMonth === 0) {
                  setCurrentMonth(11);
                  setCurrentYear(currentYear - 1);
                } else {
                  setCurrentMonth(currentMonth - 1);
                }
              }}
            >
              Prev Month
            </button>
            <button
              className="btn-chip"
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                padding: '0.3rem 0.65rem',
                fontSize: '0.82rem',
                fontWeight: '700',
                color: '#475569',
                cursor: 'pointer'
              }}
              onClick={() => {
                if (currentMonth === 11) {
                  setCurrentMonth(0);
                  setCurrentYear(currentYear + 1);
                } else {
                  setCurrentMonth(currentMonth + 1);
                }
              }}
            >
              Next Month
            </button>
          </div>
        </div>

        {/* 4-Column Stat Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '0.85rem',
            width: '100%'
          }}
        >
          <div className="card stat-card" style={{ padding: '1.25rem 0.75rem', textAlign: 'center' }}>
            <div className="stat-value text-success" style={{ fontSize: '1.75rem', fontWeight: '800' }}>
              {(stats.totalMinFocused / 60).toFixed(1)}h
            </div>
            <div className="stat-label" style={{ fontSize: '0.65rem', fontWeight: '800', marginTop: '0.5rem', color: '#64748B' }}>
              FOCUS HOURS
            </div>
          </div>

          <div className="card stat-card" style={{ padding: '1.25rem 0.75rem', textAlign: 'center' }}>
            <div className="stat-value" style={{ fontSize: '1.75rem', fontWeight: '800' }}>
              {stats.totalPomodoros}
            </div>
            <div className="stat-label" style={{ fontSize: '0.65rem', fontWeight: '800', marginTop: '0.5rem', color: '#64748B' }}>
              POMODOROS
            </div>
          </div>

          <div className="card stat-card" style={{ padding: '1.25rem 0.75rem', textAlign: 'center' }}>
            <div className="stat-value text-drift" style={{ fontSize: '1.75rem', fontWeight: '800', color: '#C2410C' }}>
              {(stats.totalMinDrifted / 60).toFixed(1)}h
            </div>
            <div className="stat-label" style={{ fontSize: '0.65rem', fontWeight: '800', marginTop: '0.5rem', color: '#64748B' }}>
              DRIFTED HOURS
            </div>
          </div>

          <div className="card stat-card" style={{ padding: '1.25rem 0.75rem', textAlign: 'center' }}>
            <div className="stat-value text-success" style={{ fontSize: '1.75rem', fontWeight: '800', color: '#15803D' }}>
              {stats.avgEfficiency}%
            </div>
            <div className="stat-label" style={{ fontSize: '0.65rem', fontWeight: '800', marginTop: '0.5rem', color: '#64748B' }}>
              AVG EFFICIENCY
            </div>
          </div>
        </div>
      </div>

      {/* 2. Focus Heatmap Calendar */}
      <div className="card heatmap-card">
        <div className="card-header-row">
          <h2 className="card-title">MONTHLY FOCUS HEATMAP</h2>
          <div className="heatmap-legend" style={{ display: 'flex', gap: '0.85rem', fontSize: '0.8rem', color: '#64748B' }}>
            <span className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="legend-box lvl-none" style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#F1F5F9' }} /> Rest
            </span>
            <span className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="legend-box" style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#F0FDF4', border: '1px solid #A7F3D0' }} /> Activity Logged
            </span>
            <span className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="legend-box lvl-low" style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#D1FAE5' }} /> 1-2 Poms
            </span>
            <span className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="legend-box lvl-high" style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#10B981' }} /> 3+ Poms
            </span>
          </div>
        </div>

        <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '-0.5rem', marginBottom: '1rem' }}>
          💡 Every day with logged activity is marked green. Click any day cell to view its full Record & Timeline.
        </p>

        {/* 7-Column Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '0.4rem',
            marginTop: '0.5rem',
            width: '100%'
          }}
        >
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="calendar-day-header" style={{ textAlign: 'center', fontSize: '0.72rem', fontWeight: '800', color: '#64748B' }}>
              {day}
            </div>
          ))}
          {calendarDays.map((cell, index) => {
            if (!cell) return <div key={index} className="calendar-cell empty" />;
            const { day, dayStr, dayData } = cell;
            const isToday = dayStr === todayStr;

            const poms = dayData ? dayData.pomodorosCompleted || 0 : 0;
            const logsCount = dayData && dayData.logs ? dayData.logs.length : 0;
            const minF = dayData ? dayData.minFocused || 0 : 0;
            const minD = dayData ? dayData.minDrifted || 0 : 0;
            const hasActivity = poms > 0 || logsCount > 0 || minF > 0 || minD > 0;

            let bgColor = '#F1F5F9';
            let borderColor = 'transparent';
            let textColor = '#94A3B8';

            if (poms >= 3 || minF >= 120) {
              bgColor = '#10B981';
              textColor = '#FFFFFF';
            } else if (poms >= 1 || minF >= 30) {
              bgColor = '#D1FAE5';
              borderColor = '#6EE7B7';
              textColor = '#065F46';
            } else if (hasActivity) {
              bgColor = '#F0FDF4';
              borderColor = '#A7F3D0';
              textColor = '#166534';
            }

            return (
              <div
                key={index}
                className="calendar-cell"
                style={{
                  backgroundColor: bgColor,
                  border: isToday ? '2.5px solid #15803D' : (borderColor !== 'transparent' ? `1px solid ${borderColor}` : 'none'),
                  boxShadow: isToday ? '0 0 12px rgba(21, 128, 61, 0.3)' : undefined,
                  color: textColor,
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease',
                  position: 'relative'
                }}
                onClick={() => setSelectedDayDetail({ day, dayStr, dayData })}
                title={`Click to view record for ${dayStr}${isToday ? ' (TODAY)' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span className="cell-day-num">{day}</span>
                  {isToday ? (
                    <span
                      style={{
                        fontSize: '0.55rem',
                        fontWeight: '800',
                        backgroundColor: '#15803D',
                        color: '#FFFFFF',
                        padding: '1px 3px',
                        borderRadius: '3px',
                        lineHeight: '1'
                      }}
                    >
                      TODAY
                    </span>
                  ) : (
                    hasActivity && logsCount > 0 && poms === 0 && (
                      <span style={{ fontSize: '0.65rem' }}>📝</span>
                    )
                  )}
                </div>

                {hasActivity && (
                  <div style={{ alignSelf: 'flex-end', fontSize: '0.65rem', fontWeight: '800' }}>
                    {poms > 0 ? `${poms}🍅` : `${logsCount}📋`}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Streaks & Achievement Badges Grid */}
      <div className="card badges-card">
        <div className="card-header-row">
          <h2 className="card-title">ACHIEVEMENT BADGES & STREAKS</h2>
        </div>

        <div className="streak-summary-banner">
          <div className="streak-stat">
            <Flame size={28} color="#EA580C" />
            <div>
              <div className="streak-num">{streaks.currentStreak} Days</div>
              <div className="streak-label">ACTIVE FOCUS STREAK</div>
            </div>
          </div>
          <div className="streak-stat">
            <Award size={28} color="#15803D" />
            <div>
              <div className="streak-num">{streaks.maxStreak} Days</div>
              <div className="streak-label">ALL-TIME BEST STREAK</div>
            </div>
          </div>
        </div>

        {/* 2-Column Badges Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '1rem',
            marginTop: '1rem',
            width: '100%'
          }}
        >
          {badges.map(badge => (
            <div key={badge.id} className={`badge-card ${badge.unlocked ? 'unlocked' : 'locked'}`}>
              <div className="badge-icon-wrap">{badge.icon}</div>
              <div className="badge-info">
                <div className="badge-title">{badge.title}</div>
                <div className="badge-subtitle">{badge.subtitle}</div>
                <div className="badge-status-tag">
                  {badge.unlocked ? 'Unlocked 🔓' : 'Locked 🔒'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Focus Efficiency Score Explanation Banner */}
      <div className="card score-explanation-card">
        <div className="explanation-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Info size={20} className="text-primary-green" />
          <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#1E293B', margin: 0 }}>
            Understanding Your Focus Efficiency Score
          </h3>
        </div>
        <p className="explanation-text" style={{ fontSize: '0.9rem', color: '#64748B', marginBottom: '0.85rem', lineHeight: '1.45' }}>
          Your Focus Efficiency Score calculates the density of deep work time vs. drift interruptions:
        </p>
        <div
          className="formula-box"
          style={{
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            fontSize: '0.85rem',
            fontFamily: 'monospace',
            color: '#334155'
          }}
        >
          <code>Focus Efficiency Score = [ Focus Minutes ÷ (Focus Minutes + Drift Minutes) ] × 100%</code>
        </div>
        <div className="score-tiers-grid" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <div className="tier-pill tier-emerald" style={{ backgroundColor: '#DCFCE7', border: '1px solid #86EFAC', color: '#15803D', padding: '0.4rem 0.75rem', borderRadius: '6px', fontSize: '0.82rem', fontWeight: '600' }}>
            <strong>90% – 100%:</strong> Peak Flow State 🌟
          </div>
          <div className="tier-pill tier-green" style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', color: '#166534', padding: '0.4rem 0.75rem', borderRadius: '6px', fontSize: '0.82rem', fontWeight: '600' }}>
            <strong>75% – 89%:</strong> High Productivity ⚡
          </div>
          <div className="tier-pill tier-orange" style={{ backgroundColor: '#FFF7ED', border: '1px solid #FED7AA', color: '#C2410C', padding: '0.4rem 0.75rem', borderRadius: '6px', fontSize: '0.82rem', fontWeight: '600' }}>
            <strong>Below 75%:</strong> Phone in another room 📱
          </div>
        </div>
      </div>

      {/* HEATMAP CLICKED DAY RECORD DETAIL MODAL */}
      {selectedDayDetail && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 99999
          }}
          onClick={() => setSelectedDayDetail(null)}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '560px',
              maxHeight: '90vh',
              overflowY: 'auto',
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              padding: '2rem',
              boxShadow: '0 20px 50px rgba(0,0,0,0.22)',
              margin: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CalendarIcon size={22} color="#15803D" />
                <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: '#1E293B' }}>
                  RECORD FOR {selectedDayDetail.dayStr}
                </h2>
              </div>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
                onClick={() => setSelectedDayDetail(null)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Floor Success Banner */}
            {selectedDayDetail.dayData && selectedDayDetail.dayData.isFloorSuccess && (
              <div
                style={{
                  backgroundColor: '#DCFCE7',
                  border: '1px solid #86EFAC',
                  color: '#15803D',
                  fontWeight: '800',
                  fontSize: '0.85rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  marginBottom: '1rem'
                }}
              >
                <Sparkles size={16} /> Today's Floor Tasks Completed!
              </div>
            )}

            {/* 4-Stat Metrics Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '0.75rem',
                marginBottom: '1.25rem',
                width: '100%'
              }}
            >
              <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.85rem 0.4rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#15803D', lineHeight: '1' }}>
                  {selectedDayDetail.dayData ? `${selectedDayDetail.dayData.minFocused || 0}m` : '0m'}
                </div>
                <div style={{ fontSize: '0.62rem', fontWeight: '800', color: '#64748B', marginTop: '0.4rem', letterSpacing: '0.08em' }}>
                  FOCUS TIME
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.85rem 0.4rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1E293B', lineHeight: '1' }}>
                  {selectedDayDetail.dayData ? selectedDayDetail.dayData.pomodorosCompleted || 0 : 0}
                </div>
                <div style={{ fontSize: '0.62rem', fontWeight: '800', color: '#64748B', marginTop: '0.4rem', letterSpacing: '0.08em' }}>
                  POMODOROS
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.85rem 0.4rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#C2410C', lineHeight: '1' }}>
                  {selectedDayDetail.dayData ? `${selectedDayDetail.dayData.minDrifted || 0}m` : '0m'}
                </div>
                <div style={{ fontSize: '0.62rem', fontWeight: '800', color: '#64748B', marginTop: '0.4rem', letterSpacing: '0.08em' }}>
                  DRIFT TIME
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.85rem 0.4rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1E293B', lineHeight: '1' }}>
                  {selectedDayDetail.dayData ? selectedDayDetail.dayData.driftsLogged || 0 : 0}
                </div>
                <div style={{ fontSize: '0.62rem', fontWeight: '800', color: '#64748B', marginTop: '0.4rem', letterSpacing: '0.08em' }}>
                  NO. OF DRIFTS
                </div>
              </div>
            </div>

            {/* Honest Event Timeline */}
            <div>
              <h4 style={{ fontSize: '0.78rem', fontWeight: '800', letterSpacing: '0.08em', color: '#64748B', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                HONEST EVENT TIMELINE
              </h4>

              {(!selectedDayDetail.dayData || !selectedDayDetail.dayData.logs || selectedDayDetail.dayData.logs.length === 0) ? (
                <p style={{ fontSize: '0.9rem', color: '#64748B', fontStyle: 'italic', margin: 0 }}>
                  No activity recorded for this day.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', width: '100%', maxHeight: '250px', overflowY: 'auto' }}>
                  {selectedDayDetail.dayData.logs.map((log, idx) => {
                    const isDrift = log.type === 'drift';
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: '0.75rem',
                          padding: '0.75rem 0.9rem',
                          backgroundColor: isDrift ? '#FFF7ED' : '#F8FAFC',
                          border: isDrift ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                          borderRadius: '10px',
                          width: '100%'
                        }}
                      >
                        <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#64748B', minWidth: '65px', flexShrink: 0 }}>
                          {log.timestamp || 'Today'}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {isDrift ? <AlertCircle size={17} color="#C2410C" /> : <CheckCircle2 size={17} color="#15803D" />}
                        </div>
                        <div style={{ flex: 1, lineHeight: '1.35', fontSize: '0.88rem' }}>
                          <span style={{ fontWeight: '700', color: '#1E293B' }}>{log.reason || log.title || 'Focus session'}</span>
                          {log.note && <span style={{ color: '#475569', fontStyle: 'italic' }}> — "{log.note}"</span>}
                        </div>
                        {isDrift && log.driftMinutes > 0 && (
                          <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#C2410C', backgroundColor: '#FFFFFF', border: '1px solid #FED7AA', padding: '0.2rem 0.5rem', borderRadius: '6px', flexShrink: 0 }}>
                            +{log.driftMinutes}m drift
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button
                type="button"
                style={{
                  backgroundColor: '#15803D',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: '700',
                  padding: '0.65rem 1.25rem',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedDayDetail(null)}
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
