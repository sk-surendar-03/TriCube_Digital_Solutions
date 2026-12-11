import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

const STATUSES = ['', 'New', 'Contacted', 'In Progress', 'Converted', 'Closed'];
const TYPES = ['', 'Software Development', 'Web Application Development', 'Enterprise Solutions', 'IT Training', 'Corporate Training', 'Internship / Career Enquiry', 'General Enquiry'];
const STATUS_COLORS = { New: '#3B82F6', Contacted: '#8B5CF6', 'In Progress': '#F59E0B', Converted: '#10B981', Closed: '#6B7280' };

function Badge({ status }) {
  const c = STATUS_COLORS[status] || '#6B7280';
  return (
    <span style={{ background: `${c}20`, color: c, padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{status}</span>
  );
}

function SkeletonRow() {
  const s = { background: 'linear-gradient(90deg,#f0f4f9 25%,#e2e8f0 50%,#f0f4f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite', borderRadius: 4 };
  return (
    <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
      {[60, 110, 140, 90, 150, 70, 60, 50].map((w, i) => (
        <td key={i} style={{ padding: '14px 16px' }}><div style={{ ...s, height: 13, width: w }} /></td>
      ))}
    </tr>
  );
}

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
    setError('');
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (filters.status) params.set('status', filters.status);
      if (filters.enquiryType) params.set('enquiryType', filters.enquiryType);
      if (filters.search) params.set('search', filters.search);
      const res = await api.get(`/api/contact?${params}`);
      setItems(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message || 'Could not load enquiries.');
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
      a.href = url; a.download = 'tricube-enquiries.csv'; a.click();
      URL.revokeObjectURL(url);
      toast.success('Enquiries exported to CSV.');
    } catch (err) {
      toast.error('Export failed: ' + (err.message || 'Unknown error'));
    } finally {
      setExporting(false);
    }
  };

  const totalPages = pagination.totalPages;
  const start = (page - 1) * 20 + 1;
  const end = Math.min(page * 20, pagination.total);

  const selStyle = { height: 40, padding: '0 32px 0 12px', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 13.5, color: '#14264F', background: '#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2394A3B8\' stroke-width=\'2\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 10px center', appearance: 'none', cursor: 'pointer', fontFamily: 'inherit', outline: 'none' };

  const pageBtn = (content, onClick, disabled, active = false) => (
    <button onClick={onClick} disabled={disabled}
      style={{ height: 32, minWidth: 32, padding: '0 10px', border: '1.5px solid', borderColor: active ? '#14264F' : '#E2E8F0', borderRadius: 6, background: active ? '#14264F' : '#fff', color: active ? '#fff' : '#55657D', fontSize: 13, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1, fontFamily: 'inherit', transition: 'all 0.15s' }}>
      {content}
    </button>
  );

  return (
    <div>
      <style>{`
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .enq-filters { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px; }
        .enq-filter-sel { height: 40px; min-width: 140px; max-width: 100%; }
        @media(max-width:640px) {
          .enq-filters > * { width: 100%; min-width: 0; flex: none; }
          .enq-filter-sel { width: 100%; }
        }
        .enq-pagination { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-top:1px solid #F1F5F9; flex-wrap:wrap; gap:8px; }
        .enq-page-btns { display:flex; gap:5px; flex-wrap:wrap; }
      `}</style>

      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: '#E6F4F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1F7A6E" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>Enquiries</div>
            <div style={{ fontSize: 13.5, color: '#55657D', marginTop: 3 }}>{pagination.total} total {pagination.total === 1 ? 'enquiry' : 'enquiries'}</div>
          </div>
        </div>
        <button onClick={handleExport} disabled={exporting}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 20px', background: '#fff', color: exporting ? '#94A3B8' : '#14264F', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: exporting ? 'not-allowed' : 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={15} height={15}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          {exporting ? 'Exporting…' : 'Export CSV'}
        </button>
      </div>

      {/* Filters */}
      <div className="enq-filters">
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={2} strokeLinecap="round" width={16} height={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            placeholder="Search name, email, subject…"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            style={{ width: '100%', boxSizing: 'border-box', height: 40, padding: '0 12px 0 38px', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 13.5, color: '#14264F', background: '#fff', outline: 'none', fontFamily: 'inherit', transition: 'border-color 0.15s' }}
            onFocus={(e) => { e.target.style.borderColor = '#1F7A6E'; }}
            onBlur={(e) => { e.target.style.borderColor = '#E2E8F0'; }}
          />
        </div>
        <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)} className="enq-filter-sel" style={selStyle}>
          {STATUSES.map((s) => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
        </select>
        <select value={filters.enquiryType} onChange={(e) => handleFilterChange('enquiryType', e.target.value)} className="enq-filter-sel" style={selStyle}>
          {TYPES.map((t) => <option key={t} value={t}>{t || 'All Types'}</option>)}
        </select>
      </div>

      {/* Error */}
      {error && (
        <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B', padding: '12px 16px', borderRadius: 8, marginBottom: 16, fontSize: 13.5 }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth={2} width={16} height={16} style={{ flexShrink: 0, marginTop: 2 }}>
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(20,38,79,0.08)', border: '1px solid rgba(226,232,240,0.6)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
                {['#', 'Name', 'Email', 'Type', 'Subject', 'Status', 'Date', ''].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11.5, fontWeight: 700, color: '#55657D', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <>
                  <SkeletonRow /><SkeletonRow /><SkeletonRow /><SkeletonRow /><SkeletonRow />
                </>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '60px 20px', textAlign: 'center' }}>
                    <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.5} strokeLinecap="round" width={32} height={32}>
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
                      </svg>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#14264F', marginBottom: 8 }}>No enquiries found</div>
                    <div style={{ fontSize: 14, color: '#94A3B8' }}>Adjust your filters or wait for new submissions.</div>
                  </td>
                </tr>
              ) : items.map((e) => (
                <tr key={e.id}
                  style={{ borderBottom: '1px solid #F1F5F9', transition: 'background 0.1s' }}
                  onMouseEnter={(el) => { el.currentTarget.style.background = '#F8FAFC'; }}
                  onMouseLeave={(el) => { el.currentTarget.style.background = ''; }}
                >
                  <td style={{ padding: '14px 16px', color: '#94A3B8' }}>
                    <span style={{ fontFamily: 'monospace', fontSize: 12, background: '#F1F5F9', padding: '2px 7px', borderRadius: 4 }}>#{e.id}</span>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#14264F', whiteSpace: 'nowrap' }}>{e.fullName}</td>
                  <td style={{ padding: '14px 16px', color: '#55657D' }}>{e.email}</td>
                  <td style={{ padding: '14px 16px', color: '#55657D', whiteSpace: 'nowrap' }}>{e.enquiryType}</td>
                  <td style={{ padding: '14px 16px', color: '#55657D', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.subject}</td>
                  <td style={{ padding: '14px 16px' }}><Badge status={e.status} /></td>
                  <td style={{ padding: '14px 16px', color: '#94A3B8', whiteSpace: 'nowrap', fontSize: 13 }}>{new Date(e.submittedAt).toLocaleDateString()}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <Link to={`/admin/enquiries/${e.id}`}
                      style={{ display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 10px', border: '1.5px solid #E2E8F0', borderRadius: 6, background: '#fff', color: '#55657D', fontSize: 12, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', transition: 'all 0.15s' }}
                      onMouseEnter={(el) => { el.currentTarget.style.borderColor = '#1F7A6E'; el.currentTarget.style.color = '#1F7A6E'; }}
                      onMouseLeave={(el) => { el.currentTarget.style.borderColor = '#E2E8F0'; el.currentTarget.style.color = '#55657D'; }}
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="enq-pagination">
            <span style={{ fontSize: 12.5, color: '#94A3B8' }}>Showing {start}–{end} of {pagination.total}</span>
            <div className="enq-page-btns">
              {pageBtn('← Prev', () => setPage((p) => p - 1), page <= 1)}
              {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                const p = i + 1;
                return pageBtn(p, () => setPage(p), false, page === p);
              })}
              {pageBtn('Next →', () => setPage((p) => p + 1), page >= totalPages)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
