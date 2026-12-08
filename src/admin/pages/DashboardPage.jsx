import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

const STATUS_COLORS = {
  New: '#3B82F6',
  Contacted: '#8B5CF6',
  'In Progress': '#F59E0B',
  Converted: '#10B981',
  Closed: '#6B7280',
};

function StatCard({ label, value, color, to }) {
  const cardStyle = {
    background: '#fff',
    borderRadius: '12px',
    padding: '24px',
    borderTop: `4px solid ${color}`,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    display: 'block',
    textDecoration: 'none',
  };

  const content = (
    <>
      <div style={{ fontSize: '28px', fontWeight: 800, color: '#14264F' }}>{value ?? '—'}</div>
      <div style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>{label}</div>
    </>
  );

  if (to) {
    return (
      <Link to={to} style={cardStyle} aria-label={`${label}: ${value ?? 0} — View all enquiries`}>
        {content}
      </Link>
    );
  }

  return <div style={cardStyle}>{content}</div>;
}

export default function DashboardPage() {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchSummary = useCallback(async ({ isRefresh = false } = {}) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setLoadError('');

    try {
      const res = await api.get('/api/dashboard/summary');
      if (!mountedRef.current) return;
      setData(res.data);
      if (isRefresh) {
        toast.success('Dashboard refreshed.');
      }
    } catch (err) {
      if (!mountedRef.current) return;
      if (err.status === 401) return;
      const msg = err.message || 'Could not load dashboard data.';
      setLoadError(msg);
      toast.error('Dashboard data failed to load. Please retry.');
    } finally {
      if (!mountedRef.current) return;
      setLoading(false);
      setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const busy = loading || refreshing;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#14264F', margin: '0 0 8px' }}>Dashboard</h1>
          <p style={{ color: '#64748B', fontSize: '14px', margin: 0 }}>Overview of contact enquiries</p>
        </div>
        <button
          type="button"
          onClick={() => fetchSummary({ isRefresh: Boolean(data) })}
          disabled={busy}
          style={{
            padding: '9px 16px',
            background: '#fff',
            color: busy ? '#94A3B8' : '#14264F',
            border: '1px solid #D5DBE3',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: busy ? 'not-allowed' : 'pointer',
          }}
        >
          {refreshing ? 'Refreshing…' : '↻ Refresh'}
        </button>
      </div>

      {loadError && (
        <div role="alert" style={{
          background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626',
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap',
        }}>
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => fetchSummary({ isRefresh: Boolean(data) })}
            disabled={busy}
            style={{
              padding: '6px 14px',
              background: '#DC2626',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: busy ? 'not-allowed' : 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      )}

      {loading && !data ? (
        <div role="status" aria-live="polite" style={{
          background: '#fff', borderRadius: '12px', padding: '40px 24px', textAlign: 'center',
          color: '#64748B', fontSize: '14px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        }}>
          Loading dashboard summary…
        </div>
      ) : data && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            <StatCard label="Total Enquiries" value={data.total} color="#14264F" to="/admin/enquiries" />
            {Object.entries(data.byStatus || {}).map(([status, count]) => (
              <StatCard key={status} label={status} value={count} color={STATUS_COLORS[status] || '#64748B'} />
            ))}
          </div>

          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#14264F', marginBottom: '16px' }}>Recent Enquiries</h2>
            {!data.recentEnquiries || data.recentEnquiries.length === 0 ? (
              <p style={{ color: '#94A3B8', fontSize: '14px' }}>No enquiries yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #E2E8F0', textAlign: 'left' }}>
                      <th style={{ padding: '10px 12px', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>Name</th>
                      <th style={{ padding: '10px 12px', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>Type</th>
                      <th style={{ padding: '10px 12px', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>Status</th>
                      <th style={{ padding: '10px 12px', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentEnquiries.map((e) => {
                      const badgeColor = STATUS_COLORS[e.status] || '#64748B';
                      return (
                        <tr key={e.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '10px 12px', color: '#14264F', fontWeight: 500, whiteSpace: 'nowrap' }}>
                            <Link to={`/admin/enquiries/${e.id}`} style={{ color: '#1F7A6E', textDecoration: 'none' }}>{e.fullName}</Link>
                          </td>
                          <td style={{ padding: '10px 12px', color: '#55657D', whiteSpace: 'nowrap' }}>{e.enquiryType}</td>
                          <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                            <span style={{
                              background: `${badgeColor}20`,
                              color: badgeColor,
                              padding: '3px 10px', borderRadius: '100px', fontSize: '12px', fontWeight: 600,
                              whiteSpace: 'nowrap',
                            }}>{e.status}</span>
                          </td>
                          <td style={{ padding: '10px 12px', color: '#94A3B8', fontSize: '13px', whiteSpace: 'nowrap' }}>
                            {new Date(e.submittedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div style={{ marginTop: '16px' }}>
              <Link to="/admin/enquiries" style={{ color: '#1F7A6E', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>
                View all enquiries →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
