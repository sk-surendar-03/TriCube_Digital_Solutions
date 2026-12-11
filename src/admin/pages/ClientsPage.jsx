import { useEffect, useState, useRef } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const MAX_MB = 5;
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const emptyForm = { name: '', logoUrl: '', websiteUrl: '', altText: '', isEnabled: true };

const inp = (val, onChange, err, placeholder, disabled, type = 'text') => ({
  el: null,
  style: {
    width: '100%', boxSizing: 'border-box', height: 42, padding: '0 14px',
    border: `1.5px solid ${err ? '#FCA5A5' : '#E2E8F0'}`, borderRadius: 8,
    fontSize: 14, outline: 'none', color: '#14264F', fontFamily: 'inherit',
    background: err ? '#FFF5F5' : '#fff', transition: 'border-color 0.15s',
  }
});

function LogoPreview({ url }) {
  if (!url) return null;
  const src = url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  return (
    <div style={{ marginTop: 8, border: '1px solid #E2E8F0', borderRadius: 6, padding: 8, display: 'inline-block', background: '#F8FAFC' }}>
      <img src={src} alt="Logo preview" style={{ maxHeight: 56, maxWidth: 160, objectFit: 'contain', display: 'block' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
    </div>
  );
}

const inpStyle = (hasErr) => ({
  width: '100%', boxSizing: 'border-box', height: 42, padding: '0 14px',
  border: `1.5px solid ${hasErr ? '#FCA5A5' : '#E2E8F0'}`, borderRadius: 8,
  fontSize: 14, outline: 'none', color: '#14264F', fontFamily: 'inherit',
  background: hasErr ? '#FFF5F5' : '#fff',
});

function ToggleSwitch({ checked, onChange, disabled }) {
  return (
    <label style={{ position: 'relative', width: 44, height: 24, cursor: disabled ? 'not-allowed' : 'pointer', flexShrink: 0, display: 'inline-block' }}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} style={{ opacity: 0, width: 0, height: 0, position: 'absolute' }} />
      <span style={{ position: 'absolute', inset: 0, background: checked ? '#1F7A6E' : '#D5DBE3', borderRadius: 100, transition: '0.2s' }} />
      <span style={{ position: 'absolute', width: 18, height: 18, left: checked ? 23 : 3, bottom: 3, background: '#fff', borderRadius: '50%', transition: '0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
    </label>
  );
}

export default function ClientsPage() {
  const { toast } = useToast();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [orderChanged, setOrderChanged] = useState(false);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/clients');
      setClients(res.data);
    } catch (err) {
      setLoadError(err.message || 'Could not load clients.');
      toast.error('Could not load clients.');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchClients(); }, []);

  const openAdd = () => { setEditId(null); setForm(emptyForm); setFieldErrors({}); setSaveError(''); setShowForm(true); };
  const openEdit = (c) => { setEditId(c.id); setForm({ name: c.name || '', logoUrl: c.logoUrl || '', websiteUrl: c.websiteUrl || '', altText: c.altText || '', isEnabled: c.isEnabled }); setFieldErrors({}); setSaveError(''); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditId(null); setForm(emptyForm); setFieldErrors({}); setSaveError(''); };
  const setField = (k, v) => { setForm((p) => ({ ...p, [k]: v })); if (fieldErrors[k]) setFieldErrors((p) => ({ ...p, [k]: '' })); };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Company name is required.';
    if (!form.logoUrl.trim()) errs.logoUrl = 'Logo image or URL is required.';
    if (form.websiteUrl.trim()) {
      try { new URL(form.websiteUrl.trim()); } catch { errs.websiteUrl = 'Enter a valid URL (https://...).'; }
    }
    return errs;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError('');
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setSaving(true);
    try {
      if (editId) {
        const res = await api.put(`/api/clients/${editId}`, form);
        setClients((prev) => prev.map((c) => c.id === editId ? res.data : c));
        toast.success('Client updated.');
      } else {
        const res = await api.post('/api/clients', form);
        setClients((prev) => [...prev, res.data]);
        toast.success('Client added.');
      }
      closeForm();
    } catch (err) {
      setSaveError(err.message || 'Save failed.');
      toast.error('Save failed: ' + (err.message || 'Unknown error'));
    } finally { setSaving(false); }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) { toast.error('Invalid file type. Use JPEG, PNG, GIF, WebP or SVG.'); e.target.value = ''; return; }
    if (file.size > MAX_MB * 1024 * 1024) { toast.error(`File too large. Max ${MAX_MB} MB.`); e.target.value = ''; return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/api/clients/upload`, { method: 'POST', credentials: 'include', body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Upload failed');
      setField('logoUrl', json.data.url);
      toast.success('Logo uploaded.');
    } catch (err) {
      toast.error('Upload failed: ' + (err.message || 'Unknown error'));
    } finally { setUploading(false); e.target.value = ''; }
  };

  const handleToggle = async (client) => {
    try {
      const res = await api.patch(`/api/clients/${client.id}/status`);
      setClients((prev) => prev.map((c) => c.id === client.id ? res.data : c));
      toast.success(`${res.data.name} ${res.data.isEnabled ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      toast.error('Could not update status: ' + (err.message || 'Unknown error'));
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await api.delete(`/api/clients/${id}`);
      setClients((prev) => prev.filter((c) => c.id !== id));
      setDeleteConfirmId(null);
      toast.success('Client deleted.');
    } catch (err) {
      toast.error('Delete failed: ' + (err.message || 'Unknown error'));
    } finally { setDeleting(false); }
  };

  const moveItem = (index, dir) => {
    const next = index + dir;
    if (next < 0 || next >= clients.length) return;
    const updated = [...clients];
    [updated[index], updated[next]] = [updated[next], updated[index]];
    setClients(updated);
    setOrderChanged(true);
  };

  const handleSaveOrder = async () => {
    setReordering(true);
    try {
      const payload = clients.map((c, i) => ({ id: c.id, sortOrder: i + 1 }));
      await api.put('/api/clients/reorder', payload);
      setOrderChanged(false);
      toast.success('Display order saved.');
    } catch (err) {
      toast.error('Could not save order: ' + (err.message || 'Unknown error'));
    } finally { setReordering(false); }
  };

  const logoSrc = (c) => { const u = c.logoUrl || ''; return u.startsWith('/uploads/') ? `${API_BASE}${u}` : u; };

  const btnPrimary = { display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 20px', background: '#1F7A6E', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' };
  const btnSecondary = { display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 20px', background: '#fff', color: '#14264F', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' };
  const btnSmSec = { height: 32, padding: '0 12px', background: '#fff', color: '#14264F', border: '1.5px solid #E2E8F0', borderRadius: 6, fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
  const btnSmDanger = { height: 32, padding: '0 12px', background: '#FEF2F2', color: '#DC2626', border: '1.5px solid #FECACA', borderRadius: 6, fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };

  return (
    <div>
      <style>{`
        .client-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 20px;
          transition: opacity 0.15s;
        }
        .client-row-info { flex: 1; min-width: 0; }
        .client-row-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .client-row-actions {
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }
        @media (max-width: 640px) {
          .client-row {
            flex-wrap: wrap;
            padding: 14px 16px;
            gap: 10px;
          }
          .client-row-order { order: 0; }
          .client-row-logo  { order: 1; }
          .client-row-info  { order: 2; flex: 1; min-width: 0; }
          .client-row-right { order: 3; width: 100%; justify-content: flex-start; padding-left: 34px; }
          .client-row-actions { order: 4; width: 100%; padding-left: 34px; }
        }
        .client-del-banner {
          background: #FEF2F2;
          border: 1px solid #FECACA;
          padding: 12px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        @media (max-width: 480px) {
          .client-del-banner { flex-direction: column; align-items: flex-start; gap: 10px; }
          .client-del-banner button { width: 100%; }
        }
      `}</style>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: '#E6F4F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1F7A6E" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>Client Logos</div>
            <div style={{ fontSize: 13.5, color: '#55657D', marginTop: 3 }}>Manage logos shown in the public marquee</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {orderChanged && (
            <button onClick={handleSaveOrder} disabled={reordering} style={{ ...btnSecondary, color: '#1F7A6E', borderColor: '#1F7A6E' }}>
              {reordering ? 'Saving…' : 'Save Order'}
            </button>
          )}
          <button onClick={openAdd} style={btnPrimary}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={15} height={15}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Add Client
          </button>
        </div>
      </div>

      {loadError && (
        <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '12px 16px', borderRadius: 8, marginBottom: 20, fontSize: 13.5 }}>{loadError}</div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#14264F', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid #F1F5F9' }}>
            {editId ? 'Edit Client' : 'Add Client'}
          </div>
          <form onSubmit={handleSave} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '0 20px' }}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#14264F', marginBottom: 7 }}>Company Name <span style={{ color: '#DC2626', marginLeft: 2 }}>*</span></label>
                <input type="text" value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="e.g. Hawklyn Tech" disabled={saving} style={inpStyle(fieldErrors.name)} />
                {fieldErrors.name && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#DC2626' }}>{fieldErrors.name}</p>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#14264F', marginBottom: 7 }}>Website URL</label>
                <input type="text" value={form.websiteUrl} onChange={(e) => setField('websiteUrl', e.target.value)} placeholder="https://example.com" disabled={saving} style={inpStyle(fieldErrors.websiteUrl)} />
                {fieldErrors.websiteUrl && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#DC2626' }}>{fieldErrors.websiteUrl}</p>}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#14264F', marginBottom: 7 }}>Logo Image <span style={{ color: '#DC2626', marginLeft: 2 }}>*</span></label>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <input type="text" value={form.logoUrl} onChange={(e) => setField('logoUrl', e.target.value)} placeholder="Paste URL or upload below" disabled={saving || uploading} style={{ ...inpStyle(fieldErrors.logoUrl), flex: 1, minWidth: 200 }} />
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading || saving}
                  style={{ ...btnSecondary, height: 42, whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {uploading ? 'Uploading…' : '↑ Upload'}
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} />
              </div>
              {fieldErrors.logoUrl && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#DC2626' }}>{fieldErrors.logoUrl}</p>}
              <LogoPreview url={form.logoUrl} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#14264F', marginBottom: 7 }}>Alt Text</label>
              <input type="text" value={form.altText} onChange={(e) => setField('altText', e.target.value)} placeholder="Descriptive text for screen readers" disabled={saving} style={inpStyle(false)} />
            </div>

            <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
              <ToggleSwitch checked={form.isEnabled} onChange={(e) => setField('isEnabled', e.target.checked)} disabled={saving} />
              <span style={{ fontSize: 14, color: '#14264F', fontWeight: 500 }}>Show on public website</span>
            </div>

            {saveError && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 13.5 }}>{saveError}</div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" disabled={saving || uploading} style={{ ...btnPrimary, background: saving ? '#94A3B8' : '#1F7A6E', cursor: saving ? 'not-allowed' : 'pointer' }}>
                {saving ? 'Saving…' : editId ? 'Update Client' : 'Add Client'}
              </button>
              <button type="button" onClick={closeForm} disabled={saving} style={btnSecondary}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Client list */}
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(20,38,79,0.08)', border: '1px solid rgba(226,232,240,0.6)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 14 }}>Loading…</div>
        ) : clients.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" width={32} height={32}>
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
              </svg>
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#14264F', marginBottom: 8 }}>No clients yet</div>
            <div style={{ fontSize: 14, color: '#94A3B8', marginBottom: 24 }}>Add a client to show their logo on the public website.</div>
            <button onClick={openAdd} style={btnPrimary}>+ Add Client</button>
          </div>
        ) : clients.map((client, index) => (
          <div key={client.id}>
            {/* Delete confirmation */}
            {deleteConfirmId === client.id && (
              <div className="client-del-banner">
                <p style={{ flex: 1, fontSize: 13.5, color: '#7F1D1D', fontWeight: 500, margin: 0 }}>
                  Delete <strong>{client.name}</strong>? This cannot be undone.
                </p>
                <button onClick={() => handleDelete(client.id)} disabled={deleting}
                  style={{ height: 34, padding: '0 16px', background: '#DC2626', color: '#fff', border: 'none', borderRadius: 7, fontSize: 13, fontWeight: 600, cursor: deleting ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                  {deleting ? 'Deleting…' : 'Yes, Delete'}
                </button>
                <button onClick={() => setDeleteConfirmId(null)} disabled={deleting}
                  style={{ height: 34, padding: '0 16px', background: '#fff', color: '#6B7280', border: '1px solid #D5DBE3', borderRadius: 7, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Cancel
                </button>
              </div>
            )}

            <div className="client-row" style={{ borderBottom: index < clients.length - 1 ? '1px solid #F1F5F9' : 'none', opacity: client.isEnabled ? 1 : 0.55 }}>
              {/* Order arrows */}
              <div className="client-row-order" style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
                <button onClick={() => moveItem(index, -1)} disabled={index === 0}
                  style={{ width: 24, height: 20, border: '1px solid #E2E8F0', borderRadius: 4, background: '#fff', cursor: index === 0 ? 'not-allowed' : 'pointer', fontSize: 9, color: '#94A3B8', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: index === 0 ? 0.4 : 1 }}>▲</button>
                <button onClick={() => moveItem(index, 1)} disabled={index === clients.length - 1}
                  style={{ width: 24, height: 20, border: '1px solid #E2E8F0', borderRadius: 4, background: '#fff', cursor: index === clients.length - 1 ? 'not-allowed' : 'pointer', fontSize: 9, color: '#94A3B8', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: index === clients.length - 1 ? 0.4 : 1 }}>▼</button>
              </div>

              {/* Logo */}
              <div className="client-row-logo" style={{ width: 72, height: 44, border: '1px solid #E2E8F0', borderRadius: 6, background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                <img src={logoSrc(client)} alt={client.altText || client.name}
                  style={{ maxHeight: 36, maxWidth: 60, objectFit: 'contain' }}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              </div>

              {/* Info */}
              <div className="client-row-info">
                <div style={{ fontSize: 14, fontWeight: 600, color: '#14264F', overflowWrap: 'anywhere' }}>{client.name}</div>
                {client.websiteUrl && (
                  <a href={client.websiteUrl} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 12, color: '#1F7A6E', textDecoration: 'none', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                    {client.websiteUrl}
                  </a>
                )}
              </div>

              {/* Toggle + badge */}
              <div className="client-row-right">
                <ToggleSwitch checked={client.isEnabled} onChange={() => handleToggle(client)} />
                <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 100, background: client.isEnabled ? 'rgba(16,185,129,0.12)' : 'rgba(107,114,128,0.1)', color: client.isEnabled ? '#065F46' : '#6B7280', whiteSpace: 'nowrap' }}>
                  {client.isEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              {/* Actions */}
              <div className="client-row-actions">
                <button onClick={() => openEdit(client)} style={btnSmSec}>Edit</button>
                <button onClick={() => setDeleteConfirmId(client.id)} style={btnSmDanger}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {orderChanged && (
        <div style={{ marginTop: 16, background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 8, padding: '12px 16px', fontSize: 13.5, color: '#78350F' }}>
          Display order changed — click <strong>Save Order</strong> to persist it.
        </div>
      )}
    </div>
  );
}
