import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAdmin } from '../hooks/useAdmin';
import { useToast } from '../context/ToastContext';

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

  const inputStyle = (hasError) => ({
    width: '100%', boxSizing: 'border-box', height: '44px', padding: '0 14px',
    border: `1px solid ${hasError ? '#FCA5A5' : '#D5DBE3'}`,
    borderRadius: '8px', fontSize: '15px', outline: 'none', color: '#14264F',
  });
  const labelStyle = { display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' };

  if (loadError) return (
    <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '16px', borderRadius: '8px', margin: '20px 0' }}>
      Could not load profile: {loadError}
    </div>
  );
  if (!profile) return <div style={{ color: '#94A3B8', padding: '20px' }}>Loading…</div>;

  return (
    <div>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#14264F', marginBottom: '24px' }}>Profile</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {/* Profile Details */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#14264F', marginBottom: '20px' }}>Account Details</h2>
          <div style={{ marginBottom: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>USERNAME</span>
            <div style={{ fontSize: '15px', color: '#14264F', marginTop: '4px' }}>{profile.username}</div>
          </div>
          <div style={{ marginBottom: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>ROLE</span>
            <div style={{ fontSize: '15px', color: '#14264F', marginTop: '4px', textTransform: 'capitalize' }}>{profile.role.replace('_', ' ')}</div>
          </div>
          <div>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>MEMBER SINCE</span>
            <div style={{ fontSize: '15px', color: '#14264F', marginTop: '4px' }}>{new Date(profile.createdAt).toLocaleDateString()}</div>
          </div>
        </div>

        {/* Edit Profile */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#14264F', marginBottom: '20px' }}>Edit Profile</h2>
          {profileError && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>{profileError}</div>
          )}
          <form onSubmit={handleProfileSave}>
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Full Name</label>
              <input style={inputStyle(!form.fullName?.trim() && profileError)} value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} required />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Email Address</label>
              <input type="email" style={inputStyle(!form.email?.trim() && profileError)} value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
            </div>
            <button type="submit" disabled={saving}
              style={{ padding: '10px 24px', background: saving ? '#94A3B8' : '#1F7A6E', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer' }}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#14264F', marginBottom: '20px' }}>Change Password</h2>
          {pwApiError && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>{pwApiError}</div>
          )}
          <form onSubmit={handlePasswordChange}>
            {[['currentPassword', 'Current Password'], ['newPassword', 'New Password (min. 8 chars)'], ['confirmPassword', 'Confirm New Password']].map(([key, label]) => (
              <div key={key} style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>{label}</label>
                <input type="password" style={inputStyle(!!pwErrors[key])} value={pwForm[key]}
                  onChange={(e) => { setPwForm((p) => ({ ...p, [key]: e.target.value })); if (pwErrors[key]) setPwErrors((p) => ({ ...p, [key]: '' })); }}
                  required />
                {pwErrors[key] && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#DC2626' }}>{pwErrors[key]}</p>}
              </div>
            ))}
            <button type="submit" disabled={changingPw}
              style={{ padding: '10px 24px', background: changingPw ? '#94A3B8' : '#14264F', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: changingPw ? 'not-allowed' : 'pointer' }}>
              {changingPw ? 'Changing…' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
