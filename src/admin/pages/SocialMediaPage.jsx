import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { SOCIAL_PLATFORM_CATALOG, PLATFORM_META, SocialPlatformIcon } from '../../context/SocialLinksContext';

function validateClientUrl(platform, rawUrl, isEnabled) {
  const url = (rawUrl || '').trim();
  if (!url) return isEnabled ? 'URL is required when enabled.' : '';

  if (platform === 'whatsapp') {
    const digitsOnly = url.replace(/[\s()-]/g, '').replace(/^\+/, '');
    if (/^\d{7,15}$/.test(digitsOnly)) return '';
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' && parsed.hostname === 'wa.me' && /^\/\d{7,15}$/.test(parsed.pathname)) {
        return '';
      }
      if (parsed.protocol === 'https:' && parsed.hostname === 'api.whatsapp.com' && /^\d{7,15}$/.test(parsed.searchParams.get('phone') || '')) {
        return '';
      }
    } catch {}
    return 'Enter a 7–15 digit phone number or https://wa.me/PHONENUMBER URL.';
  }

  try {
    const parsed = new URL(url);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname) return '';
  } catch {}
  return 'Enter a valid URL starting with https:// or http://.';
}

export default function SocialMediaPage() {
  const { toast } = useToast();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Add Social Media state
  const [showAdd, setShowAdd] = useState(false);
  const [newForm, setNewForm] = useState({ platform: '', url: '', isEnabled: true });
  const [addError, setAddError] = useState('');
  const [adding, setAdding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const normalizeRows = useCallback((rows) => {
    return (rows || []).map((row) => {
      const meta = PLATFORM_META[row.platform] || {
        platform: row.platform,
        label: row.platform.charAt(0).toUpperCase() + row.platform.slice(1),
        hint: 'Full profile URL (https://...)',
        badgeBg: '#1F7A6E',
      };
      return {
        id: row.id,
        platform: row.platform,
        label: meta.label,
        hint: meta.hint,
        badgeBg: meta.badgeBg,
        url: row.url || '',
        isEnabled: Boolean(row.isEnabled),
      };
    });
  }, []);

  const loadLinks = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const r = await api.get('/api/social');
      setLinks(normalizeRows(r.data || []));
    } catch (e) {
      if (e.status === 401) return;
      const msg = e.message || 'Could not load social links.';
      setLoadError(msg);
      toast.error('Could not load social links.');
    } finally {
      setLoading(false);
    }
  }, [normalizeRows, toast]);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  const existingPlatforms = new Set(links.map((l) => l.platform));
  const availableToAdd = SOCIAL_PLATFORM_CATALOG.filter((p) => !existingPlatforms.has(p.platform));

  const openAddForm = () => {
    const first = availableToAdd[0]?.platform || '';
    setNewForm({ platform: first, url: '', isEnabled: true });
    setAddError('');
    setShowAdd(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddError('');

    if (!newForm.platform) {
      setAddError('Please select a social media platform.');
      return;
    }
    const errMsg = validateClientUrl(newForm.platform, newForm.url, newForm.isEnabled);
    if (errMsg) {
      setAddError(errMsg);
      return;
    }

    setAdding(true);
    try {
      const res = await api.post('/api/social/item', {
        platform: newForm.platform,
        url: newForm.url.trim(),
        isEnabled: Boolean(newForm.isEnabled),
      });
      setLinks((prev) => [...prev, ...normalizeRows([res.data])]);
      setShowAdd(false);
      setNewForm({ platform: '', url: '', isEnabled: true });
      toast.success('Social media link added successfully.');
    } catch (err) {
      if (err.status === 401) return;
      const msg = err.message || 'Failed to add social media link.';
      setAddError(msg);
      toast.error(msg);
    } finally {
      setAdding(false);
    }
  };

  const updateLink = (platform, field, value) => {
    setLinks((prev) => prev.map((l) => l.platform === platform ? { ...l, [field]: value } : l));
    if (fieldErrors[platform]) {
      setFieldErrors((prev) => ({ ...prev, [platform]: '' }));
    }
    if (saveError) setSaveError('');
  };

  const handleDelete = async (item) => {
    setDeletingId(item.id);
    try {
      await api.delete(`/api/social/${item.id}`);
      setLinks((prev) => prev.filter((l) => l.id !== item.id));
      setConfirmDeleteId(null);
      toast.success(`${item.label} link deleted.`);
    } catch (err) {
      if (err.status === 401) return;
      toast.error(err.message || 'Could not delete social link.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError('');

    const errs = {};
    for (const l of links) {
      const msg = validateClientUrl(l.platform, l.url, l.isEnabled);
      if (msg) errs[l.platform] = msg;
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      const firstMsg = Object.values(errs)[0];
      setSaveError(firstMsg);
      toast.error(firstMsg);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const payload = links.map((l) => ({
        platform: l.platform,
        url: (l.url || '').trim(),
        isEnabled: Boolean(l.isEnabled),
      }));
      const res = await api.post('/api/social', { links: payload });
      if (Array.isArray(res.data)) {
        setLinks(normalizeRows(res.data));
      }
      toast.success('Social links saved successfully.');
    } catch (err) {
      if (err.status === 401) return;
      const msg = err.message || 'Failed to save social links.';
      setSaveError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const selectedAddMeta = PLATFORM_META[newForm.platform];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#14264F', margin: '0 0 8px' }}>Social Media Management</h1>
          <p style={{ color: '#64748B', fontSize: '14px', margin: 0 }}>Manage social links shown on the public website footer and contact page.</p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          disabled={loading || availableToAdd.length === 0}
          style={{
            padding: '10px 18px',
            background: loading || availableToAdd.length === 0 ? '#94A3B8' : '#1F7A6E',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 700,
            cursor: loading || availableToAdd.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          + Add Social Media
        </button>
      </div>

      {loadError && (
        <div role="alert" style={{
          background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626',
          padding: '12px 16px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap',
        }}>
          <span>Could not load social links: {loadError}</span>
          <button
            type="button"
            onClick={loadLinks}
            style={{ padding: '6px 14px', background: '#DC2626', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
          >
            Retry
          </button>
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleAddSubmit} noValidate style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#14264F', margin: '0 0 16px' }}>Add Social Media Link</h2>
          {addError && (
            <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
              {addError}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label htmlFor="add-social-platform" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
                Platform <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <select
                id="add-social-platform"
                value={newForm.platform}
                onChange={(e) => { setNewForm((p) => ({ ...p, platform: e.target.value })); setAddError(''); }}
                disabled={adding}
                style={{ width: '100%', boxSizing: 'border-box', height: '44px', padding: '0 12px', border: '1px solid #D5DBE3', borderRadius: '8px', fontSize: '14px', color: '#14264F', background: '#fff' }}
              >
                {availableToAdd.map((p) => (
                  <option key={p.platform} value={p.platform}>{p.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="add-social-url" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
                URL / Account <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                id="add-social-url"
                value={newForm.url}
                onChange={(e) => { setNewForm((p) => ({ ...p, url: e.target.value })); setAddError(''); }}
                placeholder={selectedAddMeta?.hint || 'https://...'}
                disabled={adding}
                style={{ width: '100%', boxSizing: 'border-box', height: '44px', padding: '0 14px', border: `1px solid ${addError ? '#FCA5A5' : '#D5DBE3'}`, borderRadius: '8px', fontSize: '14px', outline: 'none', color: '#14264F' }}
              />
              {selectedAddMeta?.hint && (
                <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#64748B' }}>{selectedAddMeta.hint}</p>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: '#14264F', fontWeight: 500 }}>
              <input
                type="checkbox"
                checked={newForm.isEnabled}
                onChange={(e) => setNewForm((p) => ({ ...p, isEnabled: e.target.checked }))}
                disabled={adding}
                style={{ accentColor: '#1F7A6E', width: '16px', height: '16px' }}
              />
              Enabled on public website
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                disabled={adding}
                style={{ padding: '9px 18px', background: '#fff', color: '#64748B', border: '1px solid #D5DBE3', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={adding}
                style={{ padding: '9px 20px', background: adding ? '#94A3B8' : '#1F7A6E', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 700, cursor: adding ? 'not-allowed' : 'pointer' }}
              >
                {adding ? 'Adding…' : 'Add Link'}
              </button>
            </div>
          </div>
        </form>
      )}

      {saveError && (
        <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px' }}>
          {saveError}
        </div>
      )}

      {loading ? (
        <div role="status" aria-live="polite" style={{ background: '#fff', borderRadius: '12px', padding: '40px 24px', textAlign: 'center', color: '#64748B', fontSize: '14px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          Loading social links…
        </div>
      ) : links.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '40px 24px', textAlign: 'center', color: '#94A3B8', fontSize: '14px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          No social media links configured yet. Click &ldquo;+ Add Social Media&rdquo; to add one.
        </div>
      ) : (
        <form onSubmit={handleSave} noValidate>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
            {links.map((link) => (
              <div key={link.platform} style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      width: '34px', height: '34px', borderRadius: '50%',
                      background: link.badgeBg || '#1F7A6E', color: '#fff',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <SocialPlatformIcon platform={link.platform} size={17} />
                    </span>
                    <label htmlFor={`social-${link.platform}`} style={{ fontWeight: 700, color: '#14264F', fontSize: '15px' }}>{link.label}</label>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: '#55657D' }}>
                      <input type="checkbox" checked={link.isEnabled}
                        onChange={(e) => updateLink(link.platform, 'isEnabled', e.target.checked)}
                        disabled={saving}
                        style={{ accentColor: '#1F7A6E', width: '16px', height: '16px' }} />
                      Enabled
                    </label>

                    {confirmDeleteId === link.id ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: 600 }}>Delete?</span>
                        <button
                          type="button"
                          onClick={() => handleDelete(link)}
                          disabled={deletingId === link.id}
                          style={{ padding: '4px 10px', background: '#DC2626', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                        >
                          {deletingId === link.id ? '…' : 'Yes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === link.id}
                          style={{ padding: '4px 10px', background: '#64748B', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(link.id)}
                        style={{ padding: '5px 10px', background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                <input
                  id={`social-${link.platform}`}
                  value={link.url}
                  onChange={(e) => updateLink(link.platform, 'url', e.target.value)}
                  placeholder={link.hint}
                  disabled={!link.isEnabled || saving}
                  aria-invalid={Boolean(fieldErrors[link.platform])}
                  style={{
                    width: '100%', boxSizing: 'border-box', height: '44px', padding: '0 14px',
                    border: `1px solid ${fieldErrors[link.platform] ? '#FCA5A5' : '#D5DBE3'}`,
                    borderRadius: '8px', fontSize: '14px', outline: 'none', color: '#14264F',
                    opacity: link.isEnabled ? 1 : 0.5,
                  }}
                />
                {fieldErrors[link.platform] && (
                  <p role="alert" style={{ margin: '6px 0 0', fontSize: '12px', color: '#DC2626' }}>{fieldErrors[link.platform]}</p>
                )}
                <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#94A3B8' }}>{link.hint}</p>
              </div>
            ))}
          </div>

          <button type="submit" disabled={saving || Boolean(loadError)} style={{ padding: '12px 32px', background: saving || loadError ? '#94A3B8' : '#1F7A6E', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: 700, cursor: saving || loadError ? 'not-allowed' : 'pointer' }}>
            {saving ? 'Saving…' : 'Save Social Links'}
          </button>
        </form>
      )}
    </div>
  );
}
