import React, { useEffect, useState, useRef } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const MAX_MB = 5;

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const emptyForm = { name: '', logoUrl: '', websiteUrl: '', altText: '', isEnabled: true };

function LogoPreview({ url }) {
  if (!url) return null;
  const src = url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  return (
    <div style={{ marginTop: '8px', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '8px', display: 'inline-block', background: '#F8FAFC' }}>
      <img
        src={src}
        alt="Logo preview"
        style={{ maxHeight: '56px', maxWidth: '160px', objectFit: 'contain', display: 'block' }}
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
      />
    </div>
  );
}

export default function ClientsPage() {
  const { toast } = useToast();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  // Upload state
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Delete confirm
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Reorder
  const [reordering, setReordering] = useState(false);
  const [orderChanged, setOrderChanged] = useState(false);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/clients');
      setClients(res.data);
    } catch (err) {
      setLoadError(err.message || 'Could not load clients.');
      toast.error('Could not load clients: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClients(); }, []);

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setFieldErrors({});
    setSaveError('');
    setShowForm(true);
  };

  const openEdit = (client) => {
    setEditId(client.id);
    setForm({
      name: client.name || '',
      logoUrl: client.logoUrl || '',
      websiteUrl: client.websiteUrl || '',
      altText: client.altText || '',
      isEnabled: client.isEnabled,
    });
    setFieldErrors({});
    setSaveError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setForm(emptyForm);
    setFieldErrors({});
    setSaveError('');
  };

  const setField = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: '' }));
  };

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
        toast.success('Client updated successfully.');
      } else {
        const res = await api.post('/api/clients', form);
        setClients((prev) => [...prev, res.data]);
        toast.success('Client added successfully.');
      }
      closeForm();
    } catch (err) {
      setSaveError(err.message || 'Save failed.');
      toast.error('Save failed: ' + (err.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Invalid file type. Use JPEG, PNG, GIF, WebP or SVG.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error(`File is too large. Maximum size is ${MAX_MB} MB.`);
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/api/clients/upload`, {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Upload failed');
      setField('logoUrl', json.data.url);
      toast.success('Logo uploaded.');
    } catch (err) {
      toast.error('Upload failed: ' + (err.message || 'Unknown error'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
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
    } finally {
      setDeleting(false);
    }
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
    } finally {
      setReordering(false);
    }
  };

  const inp = (key, label, opts = {}) => (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '6px' }}>
        {label}{opts.required && <span style={{ color: '#DC2626', marginLeft: '3px' }}>*</span>}
      </label>
      <input
        type={opts.type || 'text'}
        value={form[key]}
        onChange={(e) => setField(key, e.target.value)}
        placeholder={opts.placeholder || ''}
        disabled={saving}
        style={{
          width: '100%', boxSizing: 'border-box', height: '40px', padding: '0 12px',
          border: `1px solid ${fieldErrors[key] ? '#FCA5A5' : '#D5DBE3'}`,
          borderRadius: '8px', fontSize: '14px', outline: 'none', color: '#14264F',
        }}
      />
      {fieldErrors[key] && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#DC2626' }}>{fieldErrors[key]}</p>}
    </div>
  );

  const logoSrc = (c) => {
    const url = c.logoUrl || '';
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#14264F', margin: 0 }}>Client Logos</h1>
          <p style={{ color: '#64748B', fontSize: '14px', margin: '4px 0 0' }}>Manage logos shown in the public marquee</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {orderChanged && (
            <button onClick={handleSaveOrder} disabled={reordering}
              style={{ padding: '10px 18px', background: reordering ? '#94A3B8' : '#1F7A6E', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: reordering ? 'not-allowed' : 'pointer' }}>
              {reordering ? 'Saving…' : 'Save Order'}
            </button>
          )}
          <button onClick={openAdd}
            style={{ padding: '10px 18px', background: '#14264F', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
            + Add Client
          </button>
        </div>
      </div>

      {loadError && (
        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>{loadError}</div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#14264F', marginBottom: '20px' }}>
            {editId ? 'Edit Client' : 'Add Client'}
          </h2>
          <form onSubmit={handleSave} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0 20px' }}>
              {inp('name', 'Company Name', { required: true, placeholder: 'e.g. Hawklyn Tech' })}
              {inp('websiteUrl', 'Website URL', { placeholder: 'https://example.com' })}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14264F', marginBottom: '6px' }}>
                Logo Image<span style={{ color: '#DC2626', marginLeft: '3px' }}>*</span>
              </label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={form.logoUrl}
                  onChange={(e) => setField('logoUrl', e.target.value)}
                  placeholder="Paste URL or upload below"
                  disabled={saving || uploading}
                  style={{
                    flex: 1, minWidth: '200px', height: '40px', padding: '0 12px',
                    border: `1px solid ${fieldErrors.logoUrl ? '#FCA5A5' : '#D5DBE3'}`,
                    borderRadius: '8px', fontSize: '14px', outline: 'none', color: '#14264F',
                    boxSizing: 'border-box',
                  }}
                />
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading || saving}
                  style={{ height: '40px', padding: '0 16px', background: '#F0F4F9', color: '#14264F', border: '1px solid #D5DBE3', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  {uploading ? 'Uploading…' : '↑ Upload'}
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} />
              </div>
              {fieldErrors.logoUrl && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#DC2626' }}>{fieldErrors.logoUrl}</p>}
              <LogoPreview url={form.logoUrl} />
            </div>

            {inp('altText', 'Alt Text', { placeholder: 'Descriptive text for screen readers' })}

            <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                id="isEnabled" type="checkbox" checked={form.isEnabled}
                onChange={(e) => setField('isEnabled', e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#1F7A6E', cursor: 'pointer' }}
              />
              <label htmlFor="isEnabled" style={{ fontSize: '14px', color: '#14264F', cursor: 'pointer' }}>
                Show on public website
              </label>
            </div>

            {saveError && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{saveError}</div>
            )}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" disabled={saving || uploading}
                style={{ padding: '10px 24px', background: saving ? '#94A3B8' : '#1F7A6E', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer' }}>
                {saving ? 'Saving…' : editId ? 'Update Client' : 'Add Client'}
              </button>
              <button type="button" onClick={closeForm} disabled={saving}
                style={{ padding: '10px 24px', background: '#fff', color: '#64748B', border: '1px solid #D5DBE3', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Client List */}
      <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>Loading…</div>
        ) : clients.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>No clients yet. Add one above.</div>
        ) : (
          <div>
            {clients.map((client, index) => (
              <div key={client.id}>
                {/* Delete confirmation banner */}
                {deleteConfirmId === client.id && (
                  <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                    <span style={{ flex: 1, fontSize: '14px', color: '#7F1D1D', fontWeight: 500 }}>
                      Delete <strong>{client.name}</strong>? This cannot be undone.
                    </span>
                    <button onClick={() => handleDelete(client.id)} disabled={deleting}
                      style={{ padding: '7px 16px', background: '#DC2626', color: '#fff', border: 'none', borderRadius: '7px', fontSize: '13px', fontWeight: 600, cursor: deleting ? 'not-allowed' : 'pointer' }}>
                      {deleting ? 'Deleting…' : 'Yes, Delete'}
                    </button>
                    <button onClick={() => setDeleteConfirmId(null)} disabled={deleting}
                      style={{ padding: '7px 16px', background: '#fff', color: '#64748B', border: '1px solid #D5DBE3', borderRadius: '7px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                      Cancel
                    </button>
                  </div>
                )}

                <div style={{
                  display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px',
                  borderBottom: index < clients.length - 1 ? '1px solid #F1F5F9' : 'none',
                  opacity: client.isEnabled ? 1 : 0.5,
                }}>
                  {/* Order arrows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flexShrink: 0 }}>
                    <button onClick={() => moveItem(index, -1)} disabled={index === 0}
                      style={{ padding: '2px 6px', border: '1px solid #D5DBE3', borderRadius: '4px', background: '#fff', cursor: index === 0 ? 'not-allowed' : 'pointer', fontSize: '10px', color: '#64748B', lineHeight: 1 }}>
                      ▲
                    </button>
                    <button onClick={() => moveItem(index, 1)} disabled={index === clients.length - 1}
                      style={{ padding: '2px 6px', border: '1px solid #D5DBE3', borderRadius: '4px', background: '#fff', cursor: index === clients.length - 1 ? 'not-allowed' : 'pointer', fontSize: '10px', color: '#64748B', lineHeight: 1 }}>
                      ▼
                    </button>
                  </div>

                  {/* Logo thumbnail */}
                  <div style={{ width: '72px', height: '44px', border: '1px solid #E2E8F0', borderRadius: '6px', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                    <img src={logoSrc(client)} alt={client.altText || client.name}
                      style={{ maxHeight: '36px', maxWidth: '64px', objectFit: 'contain' }}
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  </div>

                  {/* Name and URL */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#14264F' }}>{client.name}</div>
                    {client.websiteUrl && (
                      <a href={client.websiteUrl} target="_blank" rel="noopener noreferrer"
                        style={{ fontSize: '12px', color: '#1F7A6E', textDecoration: 'none', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {client.websiteUrl}
                      </a>
                    )}
                  </div>

                  {/* Enabled toggle */}
                  <button onClick={() => handleToggle(client)}
                    style={{
                      padding: '5px 12px', border: '1px solid', borderRadius: '100px', fontSize: '12px', fontWeight: 600,
                      cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                      background: client.isEnabled ? '#DCFCE7' : '#F1F5F9',
                      color: client.isEnabled ? '#16A34A' : '#64748B',
                      borderColor: client.isEnabled ? '#86EFAC' : '#D5DBE3',
                    }}>
                    {client.isEnabled ? '✓ Enabled' : 'Disabled'}
                  </button>

                  {/* Edit / Delete */}
                  <button onClick={() => openEdit(client)}
                    style={{ padding: '7px 14px', border: '1px solid #D5DBE3', borderRadius: '7px', background: '#fff', color: '#14264F', fontSize: '13px', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
                    Edit
                  </button>
                  <button onClick={() => setDeleteConfirmId(client.id)}
                    style={{ padding: '7px 14px', border: '1px solid #FECACA', borderRadius: '7px', background: '#FEF2F2', color: '#DC2626', fontSize: '13px', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {orderChanged && (
        <div style={{ marginTop: '16px', background: '#FFFBEB', border: '1px solid #FCD34D', borderRadius: '8px', padding: '12px 16px', fontSize: '14px', color: '#92400E' }}>
          Display order changed — click <strong>Save Order</strong> to persist it.
        </div>
      )}
    </div>
  );
}
