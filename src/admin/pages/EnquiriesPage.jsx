import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

const STATUSES = ['', 'New', 'Contacted', 'In Progress', 'Converted', 'Closed'];
const TYPES = ['', 'Software Development', 'Web Application Development', 'Enterprise Solutions', 'IT Training', 'Corporate Training', 'Internship / Career Enquiry', 'General Enquiry'];

const STATUS_COLORS = { New: '#3B82F6', Contacted: '#8B5CF6', 'In Progress': '#F59E0B', Converted: '#10B981', Closed: '#6B7280' };

export default function EnquiriesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: '', enquiryType: '', search: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (filters.status) params.set('status', filters.status);
      if (filters.enquiryType) params.set('enquiryType', filters.enquiryType);
      if (filters.search) params.set('search', filters.search);
      const res = await api.get(`/api/contact?${params}`);
      setItems(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleFilterChange = (key, val) => {
    setFilters((p) => ({ ...p, [key]: val }));
    setPage(1);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.set('status', filters.status);
      if (filters.enquiryType) params.set('enquiryType', filters.enquiryType);
      if (filters.search) params.set('search', filters.search);
      const blob = await api.get(`/api/contact/export/csv?${params}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tricube-enquiries.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Enquiries exported to CSV.');
    } catch (err) {
      toast.error('Export failed: ' + (err.message || 'Unknown error'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#14264F', margin: 0 }}>Enquiries</h1>
          <p style={{ color: '#64748B', fontSize: '14px', margin: '4px 0 0' }}>
            {pagination.total} total {pagination.total === 1 ? 'enquiry' : 'enquiries'}
          </p>
        </div>
        <button onClick={handleExport} disabled={exporting} style={{
          background: '#14264F', color: '#fff', border: 'none', borderRadius: '8px',
          padding: '10px 18px', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
        }}>
          {exporting ? 'Exporting…' : '↓ Export CSV'}
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <input
          placeholder="Search name, email, subject…"
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          style={{ flex: '1', minWidth: '200px', height: '40px', padding: '0 12px', border: '1px solid #D5DBE3', borderRadius: '8px', fontSize: '14px' }}
        />
        <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}
          style={{ height: '40px', padding: '0 12px', border: '1px solid #D5DBE3', borderRadius: '8px', fontSize: '14px', background: '#fff' }}>
          {STATUSES.map((s) => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
        </select>
        <select value={filters.enquiryType} onChange={(e) => handleFilterChange('enquiryType', e.target.value)}
          style={{ height: '40px', padding: '0 12px', border: '1px solid #D5DBE3', borderRadius: '8px', fontSize: '14px', background: '#fff' }}>
          {TYPES.map((t) => <option key={t} value={t}>{t || 'All Types'}</option>)}
        </select>
      </div>

      {error && <div style={{ background: '#FEF2F2', color: '#DC2626', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{error}</div>}

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
                {['#', 'Name', 'Email', 'Type', 'Subject', 'Status', 'Date', ''].map((h) => (
                  <th key={h} style={{ padding: '12px 14px', textAlign: 'left', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ padding: '32px', textAlign: 'center', color: '#94A3B8' }}>Loading…</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={8} style={{ padding: '32px', textAlign: 'center', color: '#94A3B8' }}>No enquiries found.</td></tr>
              ) : items.map((e) => (
                <tr key={e.id} style={{ borderBottom: '1px solid #F1F5F9', transition: 'background 0.1s' }}
                  onMouseEnter={(el) => { el.currentTarget.style.background = '#F8FAFC'; }}
                  onMouseLeave={(el) => { el.currentTarget.style.background = ''; }}>
                  <td style={{ padding: '12px 14px', color: '#94A3B8' }}>{e.id}</td>
                  <td style={{ padding: '12px 14px', fontWeight: 600, color: '#14264F', whiteSpace: 'nowrap' }}>{e.fullName}</td>
                  <td style={{ padding: '12px 14px', color: '#55657D' }}>{e.email}</td>
                  <td style={{ padding: '12px 14px', color: '#55657D', whiteSpace: 'nowrap' }}>{e.enquiryType}</td>
                  <td style={{ padding: '12px 14px', color: '#55657D', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.subject}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={{ background: (STATUS_COLORS[e.status] || '#64748B') + '20', color: STATUS_COLORS[e.status] || '#64748B', padding: '3px 10px', borderRadius: '100px', fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap' }}>{e.status}</span>
                  </td>
                  <td style={{ padding: '12px 14px', color: '#94A3B8', whiteSpace: 'nowrap' }}>{new Date(e.submittedAt).toLocaleDateString()}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <Link to={`/admin/enquiries/${e.id}`} style={{ color: '#1F7A6E', fontWeight: 600, textDecoration: 'none', fontSize: '13px' }}>View →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: '1px solid #E2E8F0' }}>
            <span style={{ fontSize: '13px', color: '#64748B' }}>Page {pagination.page} of {pagination.totalPages}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
                style={{ padding: '6px 14px', border: '1px solid #D5DBE3', borderRadius: '6px', background: '#fff', cursor: page > 1 ? 'pointer' : 'not-allowed', fontSize: '13px' }}>
                ← Prev
              </button>
              <button disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}
                style={{ padding: '6px 14px', border: '1px solid #D5DBE3', borderRadius: '6px', background: '#fff', cursor: page < pagination.totalPages ? 'pointer' : 'not-allowed', fontSize: '13px' }}>
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
