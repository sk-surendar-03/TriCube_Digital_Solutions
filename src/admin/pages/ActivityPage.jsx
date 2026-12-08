import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function ActivityPage() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/activity-logs?page=${page}&limit=30`);
      setItems(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error('Could not load activity log: ' + (err.message || 'Unknown error'));
    } finally { setLoading(false); }
  }, [page, toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <div>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#14264F', marginBottom: '8px' }}>Activity Log</h1>
      <p style={{ color: '#64748B', fontSize: '14px', marginBottom: '24px' }}>{pagination.total} total entries</p>

      <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
              {['Time', 'Admin', 'Action', 'Description', 'IP'].map((h) => (
                <th key={h} style={{ padding: '12px 14px', textAlign: 'left', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94A3B8' }}>Loading…</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94A3B8' }}>No activity yet.</td></tr>
            ) : items.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                <td style={{ padding: '10px 14px', color: '#94A3B8', whiteSpace: 'nowrap', fontSize: '12px' }}>{new Date(item.createdAt).toLocaleString()}</td>
                <td style={{ padding: '10px 14px', color: '#14264F', fontWeight: 500 }}>{item.admin?.fullName || '—'}</td>
                <td style={{ padding: '10px 14px' }}>
                  <span style={{ background: '#E0F2FE', color: '#0369A1', padding: '2px 8px', borderRadius: '100px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.05em' }}>{item.action}</span>
                </td>
                <td style={{ padding: '10px 14px', color: '#55657D' }}>{item.description || '—'}</td>
                <td style={{ padding: '10px 14px', color: '#94A3B8', fontSize: '12px' }}>{item.ipAddress || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {pagination.totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: '1px solid #E2E8F0' }}>
            <span style={{ fontSize: '13px', color: '#64748B' }}>Page {pagination.page} of {pagination.totalPages}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} style={{ padding: '6px 14px', border: '1px solid #D5DBE3', borderRadius: '6px', background: '#fff', cursor: page > 1 ? 'pointer' : 'not-allowed', fontSize: '13px' }}>← Prev</button>
              <button disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} style={{ padding: '6px 14px', border: '1px solid #D5DBE3', borderRadius: '6px', background: '#fff', cursor: page < pagination.totalPages ? 'pointer' : 'not-allowed', fontSize: '13px' }}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
