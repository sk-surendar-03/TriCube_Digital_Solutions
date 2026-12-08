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

  const inputStyle = (key) => ({
    width: '100%', boxSizing: 'border-box', height: '44px', padding: '0 14px',
    border: `1px solid ${fieldErrors[key] ? '#FCA5A5' : '#D5DBE3'}`,
    borderRadius: '8px', fontSize: '15px', outline: 'none', color: '#14264F',
    transition: 'border-color 0.15s',
  });

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #14264F 0%, #1F4080 50%, #1F7A6E 100%)',
      fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
    }}>
      <div style={{
        background: '#fff', borderRadius: '1.5rem', padding: '48px 40px', width: '100%',
        maxWidth: '400px', boxShadow: '0 32px 80px rgba(0,0,0,0.25)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>
            TriCube Admin
          </div>
          <div style={{ color: '#64748B', fontSize: '14px', marginTop: '6px' }}>
            Sign in to your account
          </div>
        </div>

        {apiError && (
          <div role="alert" style={{
            background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626',
            padding: '12px 16px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px',
          }}>
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
              Username or Email
            </label>
            <input
              type="text" value={form.username} autoComplete="username"
              aria-invalid={!!fieldErrors.username}
              onChange={(e) => { setForm((p) => ({ ...p, username: e.target.value })); if (fieldErrors.username) setFieldErrors((p) => ({ ...p, username: '' })); }}
              disabled={loading}
              style={inputStyle('username')}
            />
            {fieldErrors.username && (
              <p role="alert" style={{ margin: '5px 0 0', fontSize: '12px', color: '#DC2626' }}>{fieldErrors.username}</p>
            )}
          </div>

          <div style={{ marginBottom: '28px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
              Password
            </label>
            <input
              type="password" value={form.password} autoComplete="current-password"
              aria-invalid={!!fieldErrors.password}
              onChange={(e) => { setForm((p) => ({ ...p, password: e.target.value })); if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' })); }}
              disabled={loading}
              style={inputStyle('password')}
            />
            {fieldErrors.password && (
              <p role="alert" style={{ margin: '5px 0 0', fontSize: '12px', color: '#DC2626' }}>{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', height: '48px', background: loading ? '#94A3B8' : '#1F7A6E',
              color: '#fff', border: 'none', borderRadius: '100px', fontSize: '16px',
              fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.2s',
            }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
