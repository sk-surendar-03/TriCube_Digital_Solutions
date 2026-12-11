import { useEffect, useState, useCallback, useRef } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const MAX_IMAGE_MB = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];

const EMPTY_FORM = {
  id: null,
  isEnabled: true,
  badgeText: 'Partner',
  heading: '',
  description: '',
  ctaLabel: '',
  ctaUrl: '',
  logoUrl: '',
  scrollThreshold: 300,
};

function resolveLogoSrc(logoUrl) {
  if (!logoUrl || !logoUrl.trim()) return '';
  const trimmed = logoUrl.trim();
  if (trimmed.startsWith('/uploads/')) return `${API_BASE}${trimmed}`;
  return trimmed;
}

function validatePromoForm(form) {
  const errs = {};
  if (!form.heading?.trim()) errs.heading = 'Heading / Title is required.';
  if (!form.ctaLabel?.trim()) errs.ctaLabel = 'CTA button label is required.';
  if (!form.ctaUrl?.trim()) {
    errs.ctaUrl = 'Destination URL is required.';
  } else {
    try {
      const parsed = new URL(form.ctaUrl.trim());
      if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
        errs.ctaUrl = 'Destination URL must start with https:// or http://.';
      }
    } catch {
      errs.ctaUrl = 'Enter a valid destination URL (include https://).';
    }
  }
  if (form.logoUrl?.trim()) {
    const val = form.logoUrl.trim();
    if (!val.startsWith('/assets/') && !val.startsWith('/uploads/')) {
      try {
        const parsed = new URL(val);
        if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
          errs.logoUrl = 'Logo URL must start with https://, http://, /assets/, or /uploads/.';
        }
      } catch {
        errs.logoUrl = 'Logo URL must be a valid URL or /uploads/ or /assets/ path.';
      }
    }
  }
  return errs;
}

export default function PromotionPage() {
  const { toast } = useToast();
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [editingMode, setEditingMode] = useState(null); // null | 'new' | promoId
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [localPreview, setLocalPreview] = useState('');
  const fileInputRef = useRef(null);

  const [togglingId, setTogglingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const loadPromos = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const r = await api.get('/api/promotion');
      const items = Array.isArray(r.data) ? r.data : (r.data ? [r.data] : []);
      setPromos(items);
    } catch (e) {
      if (e.status === 401) return;
      const msg = e.message || 'Could not load promotions.';
      setLoadError(msg);
      toast.error('Could not load promotions.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPromos();
  }, [loadPromos]);

  const clearPreview = () => {
    if (localPreview) {
      URL.revokeObjectURL(localPreview);
      setLocalPreview('');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openNew = () => {
    clearPreview();
    setForm({ ...EMPTY_FORM });
    setFieldErrors({});
    setSaveError('');
    setUploadError('');
    setEditingMode('new');
  };

  const openEdit = (promo) => {
    clearPreview();
    setForm({
      id: promo.id,
      isEnabled: Boolean(promo.isEnabled),
      badgeText: promo.badgeText || '',
      heading: promo.heading || '',
      description: promo.description || '',
      ctaLabel: promo.ctaLabel || '',
      ctaUrl: promo.ctaUrl || '',
      logoUrl: promo.logoUrl || '',
      scrollThreshold: promo.scrollThreshold ?? 300,
    });
    setFieldErrors({});
    setSaveError('');
    setUploadError('');
    setEditingMode(promo.id);
  };

  const cancelEdit = () => {
    clearPreview();
    setEditingMode(null);
    setFieldErrors({});
    setSaveError('');
    setUploadError('');
  };

  const setField = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (fieldErrors[k]) setFieldErrors((p) => ({ ...p, [k]: '' }));
    if (saveError) setSaveError('');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      const msg = 'Unsupported image type. Please upload JPEG, PNG, GIF, WebP, or SVG.';
      setUploadError(msg);
      toast.error(msg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      const msg = `Image is too large. Maximum size is ${MAX_IMAGE_MB} MB.`;
      setUploadError(msg);
      toast.error(msg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const previewObjectUrl = URL.createObjectURL(file);
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(previewObjectUrl);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${API_BASE}/api/promotion/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Image upload failed.');
      }
      setField('logoUrl', json.data.url);
      URL.revokeObjectURL(previewObjectUrl);
      setLocalPreview('');
      toast.success(`Image "${json.data.originalName}" uploaded.`);
    } catch (err) {
      URL.revokeObjectURL(previewObjectUrl);
      setLocalPreview('');
      const msg = err.message || 'Image upload failed.';
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError('');

    const errs = validatePromoForm(form);
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      const first = Object.values(errs)[0];
      setSaveError(first);
      toast.error(first);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const payload = {
        isEnabled: Boolean(form.isEnabled),
        badgeText: (form.badgeText || '').trim(),
        heading: form.heading.trim(),
        description: (form.description || '').trim(),
        ctaLabel: form.ctaLabel.trim(),
        ctaUrl: form.ctaUrl.trim(),
        logoUrl: (form.logoUrl || '').trim(),
        scrollThreshold: Math.max(0, Number.parseInt(form.scrollThreshold ?? 300, 10) || 0),
      };

      if (editingMode === 'new') {
        await api.post('/api/promotion', payload);
        toast.success('Promotion created successfully.');
      } else {
        await api.put(`/api/promotion/${editingMode}`, payload);
        toast.success('Promotion updated successfully.');
      }
      clearPreview();
      setEditingMode(null);
      await loadPromos();
    } catch (err) {
      if (err.status === 401) return;
      const msg = err.message || 'Failed to save promotion.';
      setSaveError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (promo) => {
    setTogglingId(promo.id);
    try {
      const nextEnabled = !promo.isEnabled;
      const res = await api.patch(`/api/promotion/${promo.id}/status`, { isEnabled: nextEnabled });
      setPromos((prev) => prev.map((p) => p.id === promo.id ? (res.data || { ...p, isEnabled: nextEnabled }) : p));
      toast.success(`Promotion ${nextEnabled ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      if (err.status === 401) return;
      toast.error(err.message || 'Could not update promotion status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (promo) => {
    setDeletingId(promo.id);
    try {
      await api.delete(`/api/promotion/${promo.id}`);
      setPromos((prev) => prev.filter((p) => p.id !== promo.id));
      if (editingMode === promo.id) cancelEdit();
      setConfirmDeleteId(null);
      toast.success(`Promotion "${promo.heading}" deleted.`);
    } catch (err) {
      if (err.status === 401) return;
      toast.error(err.message || 'Could not delete promotion.');
    } finally {
      setDeletingId(null);
    }
  };

  const totalImpressions = promos.reduce((sum, p) => sum + (p.impressions || 0), 0);
  const totalClicks = promos.reduce((sum, p) => sum + (p.clicks || 0), 0);
  const totalDismissals = promos.reduce((sum, p) => sum + (p.dismissals || 0), 0);
  const activeCount = promos.filter((p) => p.isEnabled).length;
  const previewSrc = localPreview || resolveLogoSrc(form.logoUrl);

  const inpStyle = (hasErr) => ({
    width: '100%',
    boxSizing: 'border-box',
    height: '44px',
    padding: '0 14px',
    border: `1px solid ${hasErr ? '#FCA5A5' : '#D5DBE3'}`,
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    color: '#14264F',
  });

  const btnPrimary = { display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 20px', background: '#1F7A6E', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };

  return (
    <div>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#C98A1B" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>Promotion</div>
            <div style={{ fontSize: 13.5, color: '#55657D', marginTop: 3 }}>Manage floating promotional cards shown on the public website.</div>
          </div>
        </div>
        <button type="button" onClick={openNew} disabled={loading}
          style={{ ...btnPrimary, background: loading ? '#94A3B8' : '#1F7A6E', cursor: loading ? 'not-allowed' : 'pointer' }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={15} height={15}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          Add Promotion
        </button>
      </div>

      {loadError && (
        <div role="alert" style={{
          background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626',
          padding: '12px 16px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap',
        }}>
          <span>{loadError}</span>
          <button
            type="button"
            onClick={loadPromos}
            style={{ padding: '6px 14px', background: '#DC2626', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Aggregate Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Active', val: activeCount, color: '#1F7A6E', bg: '#E6F4F2', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={18} height={18}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
          { label: 'Impressions', val: totalImpressions, color: '#3B82F6', bg: '#EFF6FF', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={18} height={18}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg> },
          { label: 'Clicks', val: totalClicks, color: '#8B5CF6', bg: '#F5F3FF', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={18} height={18}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg> },
          { label: 'Dismissals', val: totalDismissals, color: '#F59E0B', bg: '#FFFBEB', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={18} height={18}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> },
        ].map(({ label, val, color, bg, icon }) => (
          <div key={label} style={{ background: '#fff', borderRadius: 12, padding: '18px 20px', boxShadow: '0 2px 8px rgba(20,38,79,0.08)', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: bg, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#14264F', lineHeight: 1 }}>{val}</div>
              <div style={{ fontSize: 12, color: '#55657D', marginTop: 4 }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Promotion Form */}
      {editingMode !== null && (
        <form onSubmit={handleSave} noValidate style={{ background: '#fff', border: '1px solid #CBD5E1', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 4px 16px rgba(15,23,42,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', gap: '12px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#14264F', margin: 0 }}>
              {editingMode === 'new' ? 'Add New Promotion' : 'Edit Promotion'}
            </h2>
            <button type="button" onClick={cancelEdit}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 14px', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: 7, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
              Cancel
            </button>
          </div>

          {saveError && (
            <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px' }}>
              {saveError}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
            <div>
              <div style={{ marginBottom: '18px' }}>
                <label htmlFor="promo-heading" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
                  Heading / Title <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  id="promo-heading"
                  type="text"
                  value={form.heading}
                  onChange={(e) => setField('heading', e.target.value)}
                  disabled={saving}
                  aria-invalid={Boolean(fieldErrors.heading)}
                  style={inpStyle(Boolean(fieldErrors.heading))}
                />
                {fieldErrors.heading && <p role="alert" style={{ margin: '5px 0 0', fontSize: '12px', color: '#DC2626' }}>{fieldErrors.heading}</p>}
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label htmlFor="promo-description" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
                  Description
                </label>
                <textarea
                  id="promo-description"
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  rows={3}
                  disabled={saving}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 14px', border: '1px solid #D5DBE3', borderRadius: '8px', fontSize: '14px', outline: 'none', color: '#14264F', resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px', marginBottom: '18px' }}>
                <div>
                  <label htmlFor="promo-badge" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
                    Badge Text
                  </label>
                  <input
                    id="promo-badge"
                    type="text"
                    value={form.badgeText}
                    onChange={(e) => setField('badgeText', e.target.value)}
                    disabled={saving}
                    style={inpStyle(false)}
                  />
                </div>
                <div>
                  <label htmlFor="promo-threshold" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
                    Scroll Trigger (px)
                  </label>
                  <input
                    id="promo-threshold"
                    type="number"
                    min="0"
                    value={form.scrollThreshold}
                    onChange={(e) => setField('scrollThreshold', e.target.value)}
                    disabled={saving}
                    style={inpStyle(false)}
                  />
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', color: '#14264F', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={form.isEnabled}
                  onChange={(e) => setField('isEnabled', e.target.checked)}
                  disabled={saving}
                  style={{ accentColor: '#1F7A6E', width: '18px', height: '18px' }}
                />
                Promotion Enabled on Public Website
              </label>
            </div>

            <div>
              <div style={{ marginBottom: '18px' }}>
                <label htmlFor="promo-cta-label" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
                  CTA Button Label <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  id="promo-cta-label"
                  type="text"
                  value={form.ctaLabel}
                  onChange={(e) => setField('ctaLabel', e.target.value)}
                  disabled={saving}
                  aria-invalid={Boolean(fieldErrors.ctaLabel)}
                  style={inpStyle(Boolean(fieldErrors.ctaLabel))}
                />
                {fieldErrors.ctaLabel && <p role="alert" style={{ margin: '5px 0 0', fontSize: '12px', color: '#DC2626' }}>{fieldErrors.ctaLabel}</p>}
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label htmlFor="promo-cta-url" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
                  Destination URL <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  id="promo-cta-url"
                  type="text"
                  value={form.ctaUrl}
                  onChange={(e) => setField('ctaUrl', e.target.value)}
                  placeholder="https://example.com"
                  disabled={saving}
                  aria-invalid={Boolean(fieldErrors.ctaUrl)}
                  style={inpStyle(Boolean(fieldErrors.ctaUrl))}
                />
                {fieldErrors.ctaUrl && <p role="alert" style={{ margin: '5px 0 0', fontSize: '12px', color: '#DC2626' }}>{fieldErrors.ctaUrl}</p>}
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label htmlFor="promo-logo-url" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '8px' }}>
                  Logo Image URL
                </label>
                <input
                  id="promo-logo-url"
                  type="text"
                  value={form.logoUrl}
                  onChange={(e) => { clearPreview(); setField('logoUrl', e.target.value); }}
                  placeholder="/assets/clients/skillup.png or https://..."
                  disabled={saving || uploading}
                  aria-invalid={Boolean(fieldErrors.logoUrl)}
                  style={inpStyle(Boolean(fieldErrors.logoUrl))}
                />
                {fieldErrors.logoUrl && <p role="alert" style={{ margin: '5px 0 0', fontSize: '12px', color: '#DC2626' }}>{fieldErrors.logoUrl}</p>}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
                <label style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  background: uploading ? '#94A3B8' : '#14264F',
                  color: '#fff',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: uploading ? 'not-allowed' : 'pointer',
                }}>
                  {uploading ? 'Uploading…' : '↑ Upload Image'}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ALLOWED_TYPES.join(',')}
                    onChange={handleImageUpload}
                    disabled={uploading || saving}
                    style={{ display: 'none' }}
                  />
                </label>
                {(form.logoUrl || localPreview) && (
                  <button
                    type="button"
                    onClick={() => { clearPreview(); setField('logoUrl', ''); }}
                    disabled={uploading || saving}
                    style={{ padding: '8px 12px', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Clear Image
                  </button>
                )}
                <span style={{ fontSize: '12px', color: '#94A3B8' }}>JPEG, PNG, GIF, WebP, SVG · max {MAX_IMAGE_MB} MB</span>
              </div>

              {uploadError && (
                <p role="alert" style={{ margin: '0 0 10px', fontSize: '12px', color: '#DC2626' }}>{uploadError}</p>
              )}

              {previewSrc && (
                <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px', background: '#F8FAFC', display: 'inline-block' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '6px', fontWeight: 600 }}>Image Preview</div>
                  <img src={previewSrc} alt="Promotion logo preview" style={{ maxHeight: '64px', maxWidth: '200px', objectFit: 'contain', display: 'block' }} />
                </div>
              )}
            </div>
          </div>

          <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="submit"
              disabled={saving || uploading}
              style={{
                padding: '11px 28px',
                background: saving || uploading ? '#94A3B8' : '#1F7A6E',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: saving || uploading ? 'not-allowed' : 'pointer',
              }}
            >
              {saving ? 'Saving…' : editingMode === 'new' ? 'Create Promotion' : 'Save Promotion'}
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              disabled={saving}
              style={{ padding: '11px 20px', background: '#fff', color: '#64748B', border: '1px solid #D5DBE3', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Promotions List */}
      {loading ? (
        <div role="status" aria-live="polite" style={{ background: '#fff', borderRadius: '12px', padding: '40px 24px', textAlign: 'center', color: '#64748B', fontSize: '14px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          Loading promotions…
        </div>
      ) : promos.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 12, padding: '60px 24px', textAlign: 'center', boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.5} strokeLinecap="round" width={32} height={32}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#14264F', marginBottom: 8 }}>No promotions yet</div>
          <div style={{ fontSize: 14, color: '#94A3B8', marginBottom: 24 }}>Create a floating promotional card to show on the public website.</div>
          <button type="button" onClick={openNew} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 20px', background: '#1F7A6E', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>+ Add Promotion</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {promos.map((promo) => (
            <div key={promo.id} style={{ background: '#fff', borderRadius: '12px', padding: '22px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flex: 1, minWidth: '240px' }}>
                  {promo.logoUrl && (
                    <div style={{ width: '72px', height: '56px', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6px', flexShrink: 0 }}>
                      <img src={resolveLogoSrc(promo.logoUrl)} alt={promo.heading} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <span style={{
                        background: promo.isEnabled ? '#D1FAE5' : '#F3F4F6',
                        color: promo.isEnabled ? '#059669' : '#6B7280',
                        padding: '2px 9px', borderRadius: '100px', fontSize: '11px', fontWeight: 700,
                      }}>
                        {promo.isEnabled ? 'Enabled' : 'Disabled'}
                      </span>
                      {promo.badgeText && (
                        <span style={{ background: '#E8F5F3', color: '#1F7A6E', padding: '2px 9px', borderRadius: '100px', fontSize: '11px', fontWeight: 700 }}>
                          {promo.badgeText}
                        </span>
                      )}
                      <span style={{ fontSize: '11px', color: '#94A3B8' }}>Trigger: {promo.scrollThreshold}px</span>
                    </div>
                    <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 700, color: '#14264F' }}>{promo.heading}</h3>
                    {promo.description && <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#55657D', lineHeight: 1.5 }}>{promo.description}</p>}
                    <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                      <span>CTA: <strong style={{ color: '#14264F' }}>{promo.ctaLabel}</strong> → <span style={{ color: '#1F7A6E' }}>{promo.ctaUrl}</span></span>
                      <span>Impressions: <strong>{promo.impressions ?? 0}</strong></span>
                      <span>Clicks: <strong>{promo.clicks ?? 0}</strong></span>
                      <span>Dismissals: <strong>{promo.dismissals ?? 0}</strong></span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => handleToggle(promo)}
                    disabled={togglingId === promo.id}
                    style={{
                      padding: '6px 12px',
                      background: promo.isEnabled ? '#FFFBEB' : '#ECFDF5',
                      color: promo.isEnabled ? '#B45309' : '#047857',
                      border: `1px solid ${promo.isEnabled ? '#FDE68A' : '#A7F3D0'}`,
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {togglingId === promo.id ? '…' : promo.isEnabled ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(promo)}
                    style={{ padding: '6px 12px', background: '#14264F', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Edit
                  </button>
                  {confirmDeleteId === promo.id ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: 600 }}>Delete?</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(promo)}
                        disabled={deletingId === promo.id}
                        style={{ padding: '5px 10px', background: '#DC2626', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        {deletingId === promo.id ? '…' : 'Yes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deletingId === promo.id}
                        style={{ padding: '5px 10px', background: '#64748B', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(promo.id)}
                      style={{ padding: '6px 12px', background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
