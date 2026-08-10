import React, { useState } from 'react';
import { Flame, Award, Shield, Target, Info, Sparkles } from 'lucide-react';
import { calculateMonthlyStats, calculateStreak } from '../utils/historyStorage';

export default function MonthlyAnalytics({ historyData }) {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-11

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
    const dayData = historyData[dayStr] || null;
    calendarDays.push({ day, dayStr, dayData });
  }

  // Calculate Badges Unlocked
  const totalLifetimePomodoros = Object.values(historyData).reduce((sum, d) => sum + (d.pomodorosCompleted || 0), 0);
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
      unlocked: Object.values(historyData).some(d => d.minFocused > 0 && d.minDrifted === 0)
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
      {/* Focus Efficiency Score Explanation Banner */}
      <div className="card score-explanation-card">
        <div className="explanation-header">
          <Info size={20} className="text-primary-green" />
          <h3>Understanding Your Focus Efficiency Score</h3>
        </div>
        <p className="explanation-text">
          Your Focus Efficiency Score calculates the density of deep work time vs. drift interruptions:
        </p>
        <div className="formula-box">
          <code>Focus Efficiency Score = [ Focus Minutes ÷ (Focus Minutes + Drift Minutes) ] × 100%</code>
        </div>
        <div className="score-tiers-grid">
          <div className="tier-pill tier-emerald"><strong>90% – 100%:</strong> Peak Flow State 🌟</div>
          <div className="tier-pill tier-green"><strong>75% – 89%:</strong> High Productivity ⚡</div>
          <div className="tier-pill tier-orange"><strong>Below 75%:</strong> Phone in another room 📱</div>
        </div>
      </div>

      {/* Monthly Overview Stats Card with Inline 4-Column Grid */}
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

        {/* Locked 4-Column Grid */}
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

      {/* Focus Heatmap Calendar */}
      <div className="card heatmap-card">
        <div className="card-header-row">
          <h2 className="card-title">MONTHLY FOCUS HEATMAP</h2>
          <div className="heatmap-legend" style={{ display: 'flex', gap: '0.85rem', fontSize: '0.8rem', color: '#64748B' }}>
            <span className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="legend-box lvl-none" style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#F1F5F9' }} /> Rest
            </span>
            <span className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="legend-box lvl-low" style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#D1FAE5' }} /> 1-2 Poms
            </span>
            <span className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="legend-box lvl-high" style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#10B981' }} /> 3+ Poms
            </span>
          </div>
        </div>

        {/* Locked 7-Column Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '0.4rem',
            marginTop: '1rem',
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
            const { day, dayData } = cell;
            let levelClass = 'lvl-none';
            if (dayData && dayData.pomodorosCompleted >= 3) {
              levelClass = 'lvl-high';
            } else if (dayData && dayData.pomodorosCompleted >= 1) {
              levelClass = 'lvl-low';
            }

            return (
              <div
                key={index}
                className={`calendar-cell ${levelClass}`}
                title={dayData ? `${dayData.pomodorosCompleted} poms, ${dayData.minFocused}m focused` : 'No activity'}
              >
                <span className="cell-day-num">{day}</span>
                {dayData && dayData.pomodorosCompleted > 0 && (
                  <span className="cell-pom-count">{dayData.pomodorosCompleted}🍅</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Streaks & Achievement Badges Grid */}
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

        {/* Locked 2-Column Badges Grid */}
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
    </div>
  );
}
