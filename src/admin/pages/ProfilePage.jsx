import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAdmin } from '../hooks/useAdmin';
import { useToast } from '../context/ToastContext';

function passwordStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const STRENGTH_LABELS = ['', 'Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
const STRENGTH_COLORS = ['', '#DC2626', '#F59E0B', '#F59E0B', '#1F7A6E', '#059669'];

export default function ProfilePage() {
  const { refresh } = useAdmin();
  const { toast } = useToast();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ fullName: '', email: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loadError, setLoadError] = useState('');
  const [profileError, setProfileError] = useState('');
  const [pwErrors, setPwErrors] = useState({});
  const [pwApiError, setPwApiError] = useState('');
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [showPw, setShowPw] = useState({ currentPassword: false, newPassword: false, confirmPassword: false });

  useEffect(() => {
    api.get('/api/profile').then((res) => {
      setProfile(res.data);
      setForm({ fullName: res.data.fullName, email: res.data.email });
    }).catch((err) => setLoadError(err.message));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileError('');
    if (!form.fullName?.trim()) { setProfileError('Full name is required.'); return; }
    if (!form.email?.trim()) { setProfileError('Email address is required.'); return; }
    setSaving(true);
    try {
      const res = await api.put('/api/profile', form);
      setProfile(res.data);
      await refresh();
      toast.success('Profile updated successfully.');
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const validatePw = () => {
    const errs = {};
    if (!pwForm.currentPassword) errs.currentPassword = 'Current password is required.';
    if (!pwForm.newPassword) errs.newPassword = 'New password is required.';
    else if (pwForm.newPassword.length < 8) errs.newPassword = 'Must be at least 8 characters.';
    if (!pwForm.confirmPassword) errs.confirmPassword = 'Please confirm your new password.';
    else if (pwForm.newPassword !== pwForm.confirmPassword) errs.confirmPassword = 'Passwords do not match.';
    return errs;
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwApiError('');
    const errs = validatePw();
    if (Object.keys(errs).length) { setPwErrors(errs); return; }
    setPwErrors({});
    setChangingPw(true);
    try {
      await api.post('/api/profile/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      setPwApiError(err.message || 'Failed to change password.');
    } finally {
      setChangingPw(false);
    }
  };

  const inpStyle = (hasError) => ({
    width: '100%', boxSizing: 'border-box', height: 44, padding: '0 14px',
    border: `1.5px solid ${hasError ? '#FCA5A5' : '#E2E8F0'}`,
    borderRadius: 8, fontSize: 14, outline: 'none', color: '#14264F', fontFamily: 'inherit',
    background: hasError ? '#FFF5F5' : '#fff',
  });
  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, color: '#14264F', marginBottom: 7 };

  const initials = profile
    ? (profile.fullName || '').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?'
    : '?';

  const strength = passwordStrength(pwForm.newPassword);

  if (loadError) return (
    <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: 16, borderRadius: 8, margin: '20px 0', fontSize: 14 }}>
      Could not load profile: {loadError}
    </div>
  );
  if (!profile) return <div style={{ color: '#94A3B8', padding: 20, fontSize: 14 }}>Loading…</div>;

  return (
    <div>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
        <div style={{ width: 42, height: 42, borderRadius: 11, background: '#E6F4F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1F7A6E" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>Profile</div>
          <div style={{ fontSize: 13.5, color: '#55657D', marginTop: 3 }}>Manage your account details and security settings.</div>
        </div>
      </div>

      {/* Avatar hero */}
      <div style={{ background: 'linear-gradient(135deg, #14264F 0%, #1F7A6E 100%)', borderRadius: 14, padding: '28px 32px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: '3px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800, color: '#fff', flexShrink: 0 }}>
          {initials}
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{profile.fullName}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>{profile.email}</span>
            <span style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '2px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700, textTransform: 'capitalize' }}>{(profile.role || '').replace('_', ' ')}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        {/* Account details */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#14264F', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid #F1F5F9' }}>Account Details</div>
          {[
            { label: 'USERNAME', value: profile.username },
            { label: 'ROLE', value: (profile.role || '').replace('_', ' '), capitalize: true },
            { label: 'MEMBER SINCE', value: new Date(profile.createdAt).toLocaleDateString() },
          ].map(({ label, value, capitalize }) => (
            <div key={label} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 14.5, color: '#14264F', fontWeight: 500, textTransform: capitalize ? 'capitalize' : 'none' }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Edit profile */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#14264F', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid #F1F5F9' }}>Edit Profile</div>
          {profileError && (
            <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{profileError}</div>
          )}
          <form onSubmit={handleProfileSave} noValidate>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Full Name <span style={{ color: '#DC2626' }}>*</span></label>
              <input value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                disabled={saving} style={inpStyle(!form.fullName?.trim() && Boolean(profileError))} required />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={labelStyle}>Email Address <span style={{ color: '#DC2626' }}>*</span></label>
              <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                disabled={saving} style={inpStyle(!form.email?.trim() && Boolean(profileError))} required />
            </div>
            <button type="submit" disabled={saving}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 42, padding: '0 24px', background: saving ? '#94A3B8' : '#1F7A6E', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Change password */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#14264F', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid #F1F5F9' }}>Change Password</div>
          {pwApiError && (
            <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{pwApiError}</div>
          )}
          <form onSubmit={handlePasswordChange} noValidate>
            {[
              { key: 'currentPassword', label: 'Current Password' },
              { key: 'newPassword', label: 'New Password (min. 8 chars)' },
              { key: 'confirmPassword', label: 'Confirm New Password' },
            ].map(({ key, label }) => (
              <div key={key} style={{ marginBottom: 16 }}>
                <label style={labelStyle}>{label}</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPw[key] ? 'text' : 'password'}
                    value={pwForm[key]}
                    onChange={(e) => { setPwForm((p) => ({ ...p, [key]: e.target.value })); if (pwErrors[key]) setPwErrors((p) => ({ ...p, [key]: '' })); }}
                    disabled={changingPw}
                    aria-invalid={Boolean(pwErrors[key])}
                    style={{ ...inpStyle(Boolean(pwErrors[key])), paddingRight: 44 }}
                    required
                  />
                  <button type="button" onClick={() => setShowPw((p) => ({ ...p, [key]: !p[key] }))}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 0, display: 'flex', lineHeight: 1 }}>
                    {showPw[key]
                      ? <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={16} height={16}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      : <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={16} height={16}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    }
                  </button>
                </div>
                {key === 'newPassword' && pwForm.newPassword && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < strength ? STRENGTH_COLORS[strength] : '#E2E8F0', transition: 'background 0.2s' }} />
                      ))}
                    </div>
                    <div style={{ fontSize: 11.5, color: STRENGTH_COLORS[strength], fontWeight: 600 }}>{STRENGTH_LABELS[strength]}</div>
                  </div>
                )}
                {pwErrors[key] && <p role="alert" style={{ margin: '5px 0 0', fontSize: 12, color: '#DC2626' }}>{pwErrors[key]}</p>}
              </div>
            ))}
            <button type="submit" disabled={changingPw}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 42, padding: '0 24px', background: changingPw ? '#94A3B8' : '#14264F', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: changingPw ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
              {changingPw ? 'Changing…' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
