import React, { useState } from 'react';
import { User, LogIn, UserPlus, X, Key, Check } from 'lucide-react';
import { getUsersList, loginUser, registerUser } from '../utils/userAuthStorage';

export default function AuthModal({ isOpen, onClose, activeUser, onUserChanged }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim()) {
      setErrorMsg('Please enter a username');
      return;
    }

    const res = isSignUp
      ? registerUser(username, password)
      : loginUser(username, password);

    if (res.success) {
      onUserChanged(res.user.username);
      onClose();
    } else {
      setErrorMsg(res.message || 'Authentication error');
    }
  };

  const usersList = getUsersList();

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 99999
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          padding: '2rem',
          boxShadow: '0 20px 50px rgba(0,0,0,0.22)',
          margin: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={22} color="#15803D" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: '#1E293B' }}>
              {isSignUp ? 'CREATE ACCOUNT' : 'USER LOGIN & PROFILES'}
            </h2>
          </div>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.88rem', color: '#64748B', marginBottom: '1.25rem', lineHeight: '1.45' }}>
          {isSignUp
            ? 'Create a new profile to keep your focus pomodoros, schedule, and logs separate.'
            : `Currently logged in as: ${activeUser}. Switch profiles or login to sync your data.`}
        </p>

        {errorMsg && (
          <div
            style={{
              backgroundColor: '#FFF7ED',
              border: '1px solid #FED7AA',
              color: '#C2410C',
              padding: '0.65rem 0.85rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: '700',
              marginBottom: '1rem'
            }}
          >
            {errorMsg}
          </div>
        )}

        {/* Existing Accounts Quick Switch */}
        {usersList.length > 0 && !isSignUp && (
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: '800', letterSpacing: '0.08em', color: '#64748B', marginBottom: '0.45rem', textTransform: 'uppercase' }}>
              SAVED PROFILES ON THIS DEVICE
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {usersList.map((u) => {
                const isActive = u.username.toLowerCase() === activeUser.toLowerCase();
                return (
                  <button
                    key={u.username}
                    type="button"
                    style={{
                      backgroundColor: isActive ? '#15803D' : '#F8FAFC',
                      color: isActive ? '#FFFFFF' : '#334155',
                      border: isActive ? '1px solid #15803D' : '1px solid #CBD5E1',
                      borderRadius: '8px',
                      padding: '0.45rem 0.85rem',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem'
                    }}
                    onClick={() => {
                      onUserChanged(u.username);
                      onClose();
                    }}
                  >
                    <User size={14} /> {u.username} {isActive && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: '800', color: '#64748B', marginBottom: '0.35rem', letterSpacing: '0.08em' }}>
                USERNAME / PROFILE NAME
              </label>
              <input
                type="text"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  backgroundColor: '#F8FAFC',
                  color: '#1E293B'
                }}
                placeholder="e.g. Devisri"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: '800', color: '#64748B', marginBottom: '0.35rem', letterSpacing: '0.08em' }}>
                PIN / PASSWORD (OPTIONAL)
              </label>
              <input
                type="password"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  fontSize: '0.95rem',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  backgroundColor: '#F8FAFC',
                  color: '#1E293B'
                }}
                placeholder="****"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              backgroundColor: '#15803D',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: '700',
              padding: '0.85rem 1.25rem',
              borderRadius: '10px',
              fontSize: '1rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginBottom: '1rem'
            }}
          >
            {isSignUp ? <UserPlus size={18} /> : <LogIn size={18} />}
            {isSignUp ? 'Create & Launch Profile' : 'Login / Launch Profile'}
          </button>
        </form>

        {/* Toggle Signup/Login */}
        <div style={{ textAlign: 'center' }}>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#15803D', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer' }}
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg('');
            }}
          >
            {isSignUp ? 'Already have a profile? Login' : "Don't have an account? Create Profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
