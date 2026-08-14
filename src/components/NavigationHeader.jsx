import React from 'react';
import { Zap, Calendar, BarChart3, Flame, User, Cloud } from 'lucide-react';
import { isSupabaseConfigured } from '../utils/supabaseClient';

export default function NavigationHeader({ activeTab, onSelectTab, streakCount, activeUser, onOpenAuthModal, tomorrowCount = 0 }) {
  return (
    <header className="app-nav-header card">
      <div className="nav-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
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

        {/* User Account Profile Badge */}
        <button
          type="button"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            backgroundColor: '#F0FDF4',
            border: '1px solid #BBF7D0',
            color: '#15803D',
            padding: '0.3rem 0.65rem',
            borderRadius: '999px',
            fontSize: '0.8rem',
            fontWeight: '800',
            cursor: 'pointer'
          }}
          onClick={onOpenAuthModal}
          title="Click to Switch Account, Sign In, or View Supabase Sync Status"
        >
          {isSupabaseConfigured ? <Cloud size={14} color="#15803D" /> : <User size={14} />}
          {activeUser || 'User'}
        </button>
      </div>

      <nav className="nav-tabs">
        <button
          className={`nav-tab-btn ${activeTab === 'focus' ? 'active' : ''}`}
          onClick={() => onSelectTab('focus')}
        >
          <Zap size={16} /> Focus Today
        </button>
        <button
          className={`nav-tab-btn ${activeTab === 'tomorrow' ? 'active' : ''}`}
          onClick={() => onSelectTab('tomorrow')}
        >
          <Calendar size={16} /> Tomorrow's Floor {tomorrowCount > 0 && `(${tomorrowCount})`}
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
