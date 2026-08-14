import React, { useState, useEffect } from 'react';
import { User, LogIn, UserPlus, X, LogOut, ShieldCheck, AlertCircle, KeyRound, ArrowLeft, Mail, Key } from 'lucide-react';
import { getUsersList, loginUser, registerUser, logoutUser, resetUserPassword, updateUserPassword } from '../utils/userAuthStorage';

export default function AuthModal({ isOpen, onClose, activeUser, onUserChanged, sessionUser, initialMode = 'signin', initialErrorMsg = '' }) {
  const [authMode, setAuthMode] = useState(initialMode); // 'signin' | 'signup' | 'forgot' | 'updatePassword'
  const [profileName, setProfileName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState(initialErrorMsg);
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialMode) setAuthMode(initialMode);
      if (initialErrorMsg) setErrorMsg(initialErrorMsg);
      else setErrorMsg('');
      setSuccessMsg('');
      setPassword('');
    }
  }, [isOpen, initialMode, initialErrorMsg]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const cleanEmail = email.trim();
    const cleanProfileName = profileName.trim();

    if (authMode === 'updatePassword') {
      if (!password || password.length < 6) {
        setErrorMsg('Please enter a new password of at least 6 characters');
        setLoading(false);
        return;
      }

      try {
        const res = await updateUserPassword(password);
        if (res.success) {
          setSuccessMsg(res.message || 'Password updated successfully!');
          if (res.user?.username) {
            onUserChanged(res.user.username);
          }
          setTimeout(() => {
            onClose();
          }, 1000);
        } else {
          setErrorMsg(res.message || 'Failed to update password');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Failed to update password');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (authMode === 'forgot') {
      if (!cleanEmail || !cleanEmail.includes('@')) {
        setErrorMsg('Please enter a valid email address');
        setLoading(false);
        return;
      }

      try {
        const res = await resetUserPassword(cleanEmail);
        if (res.success) {
          setSuccessMsg(res.message);
        } else {
          setErrorMsg(res.message || 'Password reset request failed');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Failed to request password reset');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (authMode === 'signup' && !cleanProfileName) {
      setErrorMsg('Please enter your Profile / Display Name');
      setLoading(false);
      return;
    }

    if (!cleanEmail) {
      setErrorMsg('Please enter your email address');
      setLoading(false);
      return;
    }

    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMsg('Please enter a valid email address (e.g. devisri@example.com)');
      setLoading(false);
      return;
    }

    if (!password) {
      setErrorMsg('Please enter a password');
      setLoading(false);
      return;
    }

    try {
      const res = authMode === 'signup'
        ? await registerUser(cleanProfileName, cleanEmail, password)
        : await loginUser(cleanEmail, password);

      if (res.success) {
        if (res.message) setSuccessMsg(res.message);
        onUserChanged(res.user.username);
        setTimeout(() => {
          onClose();
        }, 600);
      } else {
        setErrorMsg(res.message || 'Authentication error');
      }
    } catch (err) {
      setErrorMsg(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    await logoutUser();
    onUserChanged('Guest');
    setLoading(false);
    onClose();
  };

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={22} color="#15803D" />
            <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: '#1E293B' }}>
              {authMode === 'updatePassword'
                ? 'SET NEW PASSWORD'
                : sessionUser
                ? 'USER PROFILE & SYNC'
                : authMode === 'forgot'
                ? 'RESET PASSWORD'
                : authMode === 'signup'
                ? 'CREATE ACCOUNT'
                : 'USER LOGIN'}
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

        {sessionUser && authMode !== 'updatePassword' ? (
          /* Active Logged In View */
          <div>
            <div style={{ backgroundColor: '#F8FAFC', borderRadius: '12px', padding: '1rem', border: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#15803D', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.1rem' }}>
                  {(activeUser || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#0F172A' }}>{activeUser}</h3>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748B' }}>{sessionUser.email}</p>
                </div>
              </div>

              <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.75rem', borderTop: '1px solid #E2E8F0', paddingTop: '0.65rem' }}>
                <ShieldCheck size={14} color="#15803D" style={{ verticalAlign: 'text-bottom', marginRight: '4px' }} />
                Your data is automatically synced to your account.
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('updatePassword');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                style={{
                  width: '100%',
                  backgroundColor: '#F8FAFC',
                  color: '#15803D',
                  border: '1.5px solid #BBF7D0',
                  fontWeight: '700',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <KeyRound size={16} /> Change Password
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleLogout}
                style={{
                  width: '100%',
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: '700',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>
        ) : (
          /* Sign In / Sign Up / Forgot Password / Update Password Form */
          <>
            <p style={{ fontSize: '0.88rem', color: '#64748B', marginBottom: '1.25rem', lineHeight: '1.45' }}>
              {authMode === 'updatePassword'
                ? 'Enter your new password below to update your account and sign in.'
                : authMode === 'forgot'
                ? 'Enter your account email address to receive a password reset link.'
                : authMode === 'signup'
                ? 'Enter your profile name, email address, and password to create your account.'
                : `Enter your account email address and password to sign in.`}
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
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  lineHeight: '1.4'
                }}
              >
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <div>{errorMsg}</div>
              </div>
            )}

            {successMsg && (
              <div
                style={{
                  backgroundColor: '#F0FDF4',
                  border: '1px solid #BBF7D0',
                  color: '#166534',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: '700',
                  marginBottom: '1rem'
                }}
              >
                {successMsg}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
                {authMode === 'signup' && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: '800', color: '#64748B', marginBottom: '0.35rem', letterSpacing: '0.08em' }}>
                      PROFILE / DISPLAY NAME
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
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      required={authMode === 'signup'}
                    />
                  </div>
                )}

                {authMode !== 'updatePassword' && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: '800', color: '#64748B', marginBottom: '0.35rem', letterSpacing: '0.08em' }}>
                      EMAIL ADDRESS
                    </label>
                    <input
                      type="email"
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
                      placeholder="e.g. devisri@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                )}

                {authMode !== 'forgot' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <label style={{ fontSize: '0.72rem', fontWeight: '800', color: '#64748B', letterSpacing: '0.08em' }}>
                        {authMode === 'updatePassword' ? 'NEW PASSWORD (MIN 6 CHARACTERS)' : 'PASSWORD'}
                      </label>
                      {authMode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('forgot');
                            setErrorMsg('');
                            setSuccessMsg('');
                          }}
                          style={{ background: 'none', border: 'none', color: '#15803D', fontWeight: '700', fontSize: '0.78rem', cursor: 'pointer' }}
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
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
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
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
                  marginBottom: '1rem',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {authMode === 'updatePassword' ? (
                  <>
                    <KeyRound size={18} />
                    {loading ? 'Updating Password...' : 'Save New Password & Sign In'}
                  </>
                ) : authMode === 'forgot' ? (
                  <>
                    <Mail size={18} />
                    {loading ? 'Sending Link...' : 'Send Reset Password Link'}
                  </>
                ) : authMode === 'signup' ? (
                  <>
                    <UserPlus size={18} />
                    {loading ? 'Authenticating...' : 'Create Account'}
                  </>
                ) : (
                  <>
                    <LogIn size={18} />
                    {loading ? 'Authenticating...' : 'Sign In'}
                  </>
                )}
              </button>
            </form>

            {/* View Mode Switches */}
            <div style={{ textAlign: 'center' }}>
              {authMode === 'forgot' || authMode === 'updatePassword' ? (
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: '#15803D', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                  onClick={() => {
                    setAuthMode('signin');
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                >
                  <ArrowLeft size={16} /> {sessionUser ? 'Back to Profile' : 'Back to Sign In'}
                </button>
              ) : (
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: '#15803D', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer' }}
                  onClick={() => {
                    setAuthMode(authMode === 'signup' ? 'signin' : 'signup');
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                >
                  {authMode === 'signup' ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
