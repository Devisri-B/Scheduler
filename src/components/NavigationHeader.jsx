import React from 'react';
import { Zap, Calendar, BarChart3, Flame } from 'lucide-react';

export default function NavigationHeader({ activeTab, onSelectTab, streakCount }) {
  return (
    <header className="app-nav-header card">
      <div className="nav-brand">
        <div className="brand-logo">
          <Zap size={20} className="logo-icon" />
          <span className="brand-name">TODAY'S FLOOR</span>
        </div>
        {streakCount > 0 && (
          <div className="streak-badge" title={`${streakCount} Day Active Streak!`}>
            <Flame size={16} fill="#EA580C" color="#EA580C" />
            <span>{streakCount} Day Streak</span>
          </div>
        )}
      </div>

      <nav className="nav-tabs">
        <button
          className={`nav-tab-btn ${activeTab === 'focus' ? 'active' : ''}`}
          onClick={() => onSelectTab('focus')}
        >
          <Zap size={16} /> Focus Today
        </button>
        <button
          className={`nav-tab-btn ${activeTab === 'archive' ? 'active' : ''}`}
          onClick={() => onSelectTab('archive')}
        >
          <Calendar size={16} /> Daily Logs
        </button>
        <button
          className={`nav-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => onSelectTab('analytics')}
        >
          <BarChart3 size={16} /> Monthly Analytics
        </button>
      </nav>
    </header>
  );
}
