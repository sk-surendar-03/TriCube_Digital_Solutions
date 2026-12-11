import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../hooks/useAdmin';

export default function LoginPage() {
  const { login } = useAdmin();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.username.trim()) errs.username = 'Username or email is required.';
    if (!form.password) errs.password = 'Password is required.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setFieldErrors({});
    setLoading(true);
    try {
      await login(form.username.trim(), form.password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setApiError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setField = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: '' }));
    if (apiError) setApiError('');
  };

  const inputStyle = (key) => ({
    width: '100%',
    boxSizing: 'border-box',
    height: 44,
    padding: '0 14px',
    border: `1.5px solid ${fieldErrors[key] ? '#FCA5A5' : '#E2E8F0'}`,
    borderRadius: 8,
    fontSize: 14,
    outline: 'none',
    color: '#14264F',
    background: fieldErrors[key] ? '#FFF5F5' : '#fff',
    fontFamily: 'inherit',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  });

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0d1b35 0%, #14264F 40%, #1F7A6E 100%)',
      fontFamily: "'Plus Jakarta Sans', system-ui, Arial, sans-serif",
      padding: 20,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Subtle pattern overlay */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.03, backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

      <div style={{
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(20px)',
        borderRadius: 20,
        padding: '48px 44px',
        width: '100%',
        maxWidth: 420,
        boxShadow: '0 8px 48px rgba(0,0,0,0.28)',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Logo + Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#14264F,#1F7A6E)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
              <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>TriCube Admin</div>
            <div style={{ fontSize: 12, color: '#94A3B8', fontWeight: 500, marginTop: 1 }}>Digital Solutions</div>
          </div>
        </div>

        <div style={{ fontSize: 24, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em', marginBottom: 6 }}>Welcome back</div>
        <div style={{ fontSize: 14, color: '#55657D', marginBottom: 32 }}>Sign in to your admin account</div>

        {/* API Error */}
        {apiError && (
          <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '12px 16px', borderRadius: 8, fontSize: 13.5, marginBottom: 20 }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth={2} width={18} height={18} style={{ flexShrink: 0, marginTop: 1 }}>
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Username */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#14264F', marginBottom: 7 }}>
              Username or Email
            </label>
            <input
              type="text"
              value={form.username}
              autoComplete="username"
              aria-invalid={!!fieldErrors.username}
              onChange={(e) => setField('username', e.target.value)}
              disabled={loading}
              style={inputStyle('username')}
              onFocus={(e) => { e.target.style.borderColor = '#1F7A6E'; e.target.style.boxShadow = '0 0 0 3px rgba(31,122,110,0.12)'; }}
              onBlur={(e) => { e.target.style.borderColor = fieldErrors.username ? '#FCA5A5' : '#E2E8F0'; e.target.style.boxShadow = 'none'; }}
              placeholder="superadmin"
            />
            {fieldErrors.username && (
              <p role="alert" style={{ margin: '5px 0 0', fontSize: 12, color: '#DC2626' }}>{fieldErrors.username}</p>
            )}
          </div>

          {/* Password */}
          <div style={{ marginBottom: 28 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#14264F', marginBottom: 7 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={form.password}
                autoComplete="current-password"
                aria-invalid={!!fieldErrors.password}
                onChange={(e) => setField('password', e.target.value)}
                disabled={loading}
                style={{ ...inputStyle('password'), paddingRight: 44 }}
                onFocus={(e) => { e.target.style.borderColor = '#1F7A6E'; e.target.style.boxShadow = '0 0 0 3px rgba(31,122,110,0.12)'; }}
                onBlur={(e) => { e.target.style.borderColor = fieldErrors.password ? '#FCA5A5' : '#E2E8F0'; e.target.style.boxShadow = 'none'; }}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                tabIndex={-1}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 2, display: 'flex', alignItems: 'center' }}
              >
                {showPw ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} width={18} height={18}>
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} width={18} height={18}>
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p role="alert" style={{ margin: '5px 0 0', fontSize: 12, color: '#DC2626' }}>{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              height: 48,
              background: loading ? '#94A3B8' : '#1F7A6E',
              color: '#fff',
              border: 'none',
              borderRadius: 100,
              fontSize: 15,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              fontFamily: 'inherit',
              letterSpacing: '0.01em',
              boxShadow: loading ? 'none' : '0 2px 12px rgba(31,122,110,0.3)',
            }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
