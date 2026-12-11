import { useEffect, useState, useCallback } from 'react';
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
      if (parsed.protocol === 'https:' && parsed.hostname === 'wa.me' && /^\/\d{7,15}$/.test(parsed.pathname)) return '';
      if (parsed.protocol === 'https:' && parsed.hostname === 'api.whatsapp.com' && /^\d{7,15}$/.test(parsed.searchParams.get('phone') || '')) return '';
    } catch {}
    return 'Enter a 7–15 digit phone number or https://wa.me/PHONENUMBER URL.';
  }
  try {
    const parsed = new URL(url);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname) return '';
  } catch {}
  return 'Enter a valid URL starting with https:// or http://.';
}

function ToggleSwitch({ checked, onChange, disabled }) {
  return (
    <label style={{ position: 'relative', width: 44, height: 24, cursor: disabled ? 'not-allowed' : 'pointer', flexShrink: 0, display: 'inline-block' }}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} style={{ opacity: 0, width: 0, height: 0, position: 'absolute' }} />
      <span style={{ position: 'absolute', inset: 0, background: checked ? '#1F7A6E' : '#D5DBE3', borderRadius: 100, transition: '0.2s' }} />
      <span style={{ position: 'absolute', width: 18, height: 18, left: checked ? 23 : 3, bottom: 3, background: '#fff', borderRadius: '50%', transition: '0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
    </label>
  );
}

export default function SocialMediaPage() {
  const { toast } = useToast();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newForm, setNewForm] = useState({ platform: '', url: '', isEnabled: true });
  const [addError, setAddError] = useState('');
  const [adding, setAdding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const normalizeRows = useCallback((rows) => {
    return (rows || []).map((row) => {
      const meta = PLATFORM_META[row.platform] || { platform: row.platform, label: row.platform.charAt(0).toUpperCase() + row.platform.slice(1), hint: 'Full profile URL (https://...)', badgeBg: '#1F7A6E' };
      return { id: row.id, platform: row.platform, label: meta.label, hint: meta.hint, badgeBg: meta.badgeBg, url: row.url || '', isEnabled: Boolean(row.isEnabled) };
    });
  }, []);

  const loadLinks = useCallback(async () => {
    setLoading(true); setLoadError('');
    try {
      const r = await api.get('/api/social');
      setLinks(normalizeRows(r.data || []));
    } catch (e) {
      if (e.status === 401) return;
      setLoadError(e.message || 'Could not load social links.');
      toast.error('Could not load social links.');
    } finally { setLoading(false); }
  }, [normalizeRows, toast]);

  useEffect(() => { loadLinks(); }, [loadLinks]);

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
    if (!newForm.platform) { setAddError('Please select a social media platform.'); return; }
    const errMsg = validateClientUrl(newForm.platform, newForm.url, newForm.isEnabled);
    if (errMsg) { setAddError(errMsg); return; }
    setAdding(true);
    try {
      const res = await api.post('/api/social/item', { platform: newForm.platform, url: newForm.url.trim(), isEnabled: Boolean(newForm.isEnabled) });
      setLinks((prev) => [...prev, ...normalizeRows([res.data])]);
      setShowAdd(false);
      setNewForm({ platform: '', url: '', isEnabled: true });
      toast.success('Social media link added successfully.');
    } catch (err) {
      if (err.status === 401) return;
      const msg = err.message || 'Failed to add social media link.';
      setAddError(msg);
      toast.error(msg);
    } finally { setAdding(false); }
  };

  const updateLink = (platform, field, value) => {
    setLinks((prev) => prev.map((l) => l.platform === platform ? { ...l, [field]: value } : l));
    if (fieldErrors[platform]) setFieldErrors((prev) => ({ ...prev, [platform]: '' }));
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
    } finally { setDeletingId(null); }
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
      setSaveError(Object.values(errs)[0]);
      toast.error(Object.values(errs)[0]);
      return;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      const payload = links.map((l) => ({ platform: l.platform, url: (l.url || '').trim(), isEnabled: Boolean(l.isEnabled) }));
      const res = await api.post('/api/social', { links: payload });
      if (Array.isArray(res.data)) setLinks(normalizeRows(res.data));
      toast.success('Social links saved successfully.');
    } catch (err) {
      if (err.status === 401) return;
      const msg = err.message || 'Failed to save social links.';
      setSaveError(msg);
      toast.error(msg);
    } finally { setSaving(false); }
  };

  const selectedAddMeta = PLATFORM_META[newForm.platform];
  const btnPrimary = { display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 20px', background: '#1F7A6E', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
  const btnSecondary = { display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 20px', background: '#fff', color: '#14264F', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
  const inpStyle = (hasErr) => ({ width: '100%', boxSizing: 'border-box', height: 44, padding: '0 14px', border: `1.5px solid ${hasErr ? '#FCA5A5' : '#E2E8F0'}`, borderRadius: 8, fontSize: 14, outline: 'none', color: '#14264F', fontFamily: 'inherit', background: hasErr ? '#FFF5F5' : '#fff' });

  return (
    <div>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: '#E6F4F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1F7A6E" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
              <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>Social Media</div>
            <div style={{ fontSize: 13.5, color: '#55657D', marginTop: 3 }}>Manage social links shown on the public website footer and contact page.</div>
          </div>
        </div>
        <button type="button" onClick={openAddForm} disabled={loading || availableToAdd.length === 0}
          style={{ ...btnPrimary, background: loading || availableToAdd.length === 0 ? '#94A3B8' : '#1F7A6E', cursor: loading || availableToAdd.length === 0 ? 'not-allowed' : 'pointer' }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={15} height={15}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          Add Platform
        </button>
      </div>

      {/* Load error */}
      {loadError && (
        <div role="alert" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '12px 16px', borderRadius: 8, fontSize: 13.5, marginBottom: 20 }}>
          <span>Could not load social links: {loadError}</span>
          <button type="button" onClick={loadLinks} style={{ padding: '5px 14px', background: '#DC2626', color: '#fff', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>Retry</button>
        </div>
      )}

      {/* Add form */}
      {showAdd && (
        <form onSubmit={handleAddSubmit} noValidate style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#14264F', marginBottom: 16, paddingBottom: 14, borderBottom: '1px solid #F1F5F9' }}>Add Social Media Link</div>
          {addError && (
            <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{addError}</div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#14264F', marginBottom: 7 }}>Platform <span style={{ color: '#DC2626' }}>*</span></label>
              <select value={newForm.platform} onChange={(e) => { setNewForm((p) => ({ ...p, platform: e.target.value })); setAddError(''); }} disabled={adding}
                style={{ ...inpStyle(false), appearance: 'none', background: '#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2394A3B8\' stroke-width=\'2\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 10px center', paddingRight: 32, cursor: 'pointer' }}>
                {availableToAdd.map((p) => <option key={p.platform} value={p.platform}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#14264F', marginBottom: 7 }}>URL / Account <span style={{ color: '#DC2626' }}>*</span></label>
              <input value={newForm.url} onChange={(e) => { setNewForm((p) => ({ ...p, url: e.target.value })); setAddError(''); }} placeholder={selectedAddMeta?.hint || 'https://...'} disabled={adding} style={inpStyle(Boolean(addError))} />
              {selectedAddMeta?.hint && <p style={{ margin: '5px 0 0', fontSize: 12, color: '#94A3B8' }}>{selectedAddMeta.hint}</p>}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14, color: '#14264F', fontWeight: 500 }}>
              <input type="checkbox" checked={newForm.isEnabled} onChange={(e) => setNewForm((p) => ({ ...p, isEnabled: e.target.checked }))} disabled={adding} style={{ accentColor: '#1F7A6E', width: 16, height: 16 }} />
              Enabled on public website
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" onClick={() => setShowAdd(false)} disabled={adding} style={btnSecondary}>Cancel</button>
              <button type="submit" disabled={adding} style={{ ...btnPrimary, background: adding ? '#94A3B8' : '#1F7A6E', cursor: adding ? 'not-allowed' : 'pointer' }}>{adding ? 'Adding…' : 'Add Link'}</button>
            </div>
          </div>
        </form>
      )}

      {saveError && (
        <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '12px 16px', borderRadius: 8, fontSize: 13.5, marginBottom: 20 }}>{saveError}</div>
      )}

      {/* Loading / empty */}
      {loading ? (
        <div role="status" aria-live="polite" style={{ background: '#fff', borderRadius: 12, padding: '40px 24px', textAlign: 'center', color: '#94A3B8', fontSize: 14, boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
          Loading social links…
        </div>
      ) : links.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 12, padding: '60px 24px', textAlign: 'center', boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" width={32} height={32}>
              <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
            </svg>
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#14264F', marginBottom: 8 }}>No social media links</div>
          <div style={{ fontSize: 14, color: '#94A3B8', marginBottom: 24 }}>Add platforms to show them on the public website.</div>
          <button type="button" onClick={openAddForm} disabled={availableToAdd.length === 0} style={{ ...btnPrimary, background: availableToAdd.length === 0 ? '#94A3B8' : '#1F7A6E' }}>+ Add Platform</button>
        </div>
      ) : (
        <form onSubmit={handleSave} noValidate>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 16, marginBottom: 24 }}>
            {links.map((link) => (
              <div key={link.platform} style={{ background: '#fff', borderRadius: 12, border: '1px solid rgba(226,232,240,0.6)', padding: 20, boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 40, height: 40, borderRadius: '50%', background: link.badgeBg || '#1F7A6E', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <SocialPlatformIcon platform={link.platform} size={18} />
                    </span>
                    <label htmlFor={`social-${link.platform}`} style={{ fontWeight: 700, color: '#14264F', fontSize: 15, cursor: 'pointer' }}>{link.label}</label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ToggleSwitch checked={link.isEnabled} onChange={(e) => updateLink(link.platform, 'isEnabled', e.target.checked)} disabled={saving} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: link.isEnabled ? '#065F46' : '#6B7280' }}>{link.isEnabled ? 'ON' : 'OFF'}</span>
                    {confirmDeleteId === link.id ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ fontSize: 12, color: '#DC2626', fontWeight: 600 }}>Delete?</span>
                        <button type="button" onClick={() => handleDelete(link)} disabled={deletingId === link.id}
                          style={{ padding: '3px 10px', background: '#DC2626', color: '#fff', border: 'none', borderRadius: 5, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                          {deletingId === link.id ? '…' : 'Yes'}
                        </button>
                        <button type="button" onClick={() => setConfirmDeleteId(null)} disabled={deletingId === link.id}
                          style={{ padding: '3px 10px', background: '#6B7280', color: '#fff', border: 'none', borderRadius: 5, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                          No
                        </button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setConfirmDeleteId(link.id)}
                        style={{ padding: '4px 10px', background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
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
                  style={{ ...inpStyle(Boolean(fieldErrors[link.platform])), opacity: link.isEnabled ? 1 : 0.5 }}
                />
                {fieldErrors[link.platform] && (
                  <p role="alert" style={{ margin: '5px 0 0', fontSize: 12, color: '#DC2626' }}>{fieldErrors[link.platform]}</p>
                )}
                <p style={{ margin: '5px 0 0', fontSize: 12, color: '#94A3B8' }}>{link.hint}</p>
              </div>
            ))}
          </div>

          <button type="submit" disabled={saving || Boolean(loadError)}
            style={{ ...btnPrimary, height: 46, fontSize: 15, padding: '0 36px', background: saving || loadError ? '#94A3B8' : '#1F7A6E', cursor: saving || loadError ? 'not-allowed' : 'pointer' }}>
            {saving ? 'Saving…' : 'Save Social Links'}
          </button>
        </form>
      )}
    </div>
  );
}
