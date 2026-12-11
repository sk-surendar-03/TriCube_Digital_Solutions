import { useEffect, useState, useCallback } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

const ACTION_STYLES = {
  LOGIN:            { bg: '#D1FAE5', color: '#065F46' },
  LOGOUT:           { bg: '#F3F4F6', color: '#374151' },
  CREATE:           { bg: '#DBEAFE', color: '#1D4ED8' },
  UPDATE:           { bg: '#EDE9FE', color: '#5B21B6' },
  DELETE:           { bg: '#FEE2E2', color: '#991B1B' },
  STATUS_CHANGE:    { bg: '#FEF3C7', color: '#92400E' },
  REPLY:            { bg: '#E0F2FE', color: '#0369A1' },
  NOTE:             { bg: '#F3E8FF', color: '#6B21A8' },
  UPLOAD:           { bg: '#CCFBF1', color: '#065F46' },
  REORDER:          { bg: '#FEF9C3', color: '#713F12' },
  PASSWORD_CHANGE:  { bg: '#FCE7F3', color: '#9D174D' },
};

function getActionStyle(action) {
  if (!action) return { bg: '#F1F5F9', color: '#475569' };
  const key = Object.keys(ACTION_STYLES).find((k) => action.toUpperCase().includes(k));
  return ACTION_STYLES[key] || { bg: '#F1F5F9', color: '#475569' };
}

function formatRelative(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `${diffD}d ago`;
  return d.toLocaleDateString();
}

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

  const initials = (name) => {
    if (!name) return '?';
    return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  };

  return (
    <div>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
        <div style={{ width: 42, height: 42, borderRadius: 11, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#5B21B6" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>Activity Log</div>
          <div style={{ fontSize: 13.5, color: '#55657D', marginTop: 3 }}>{pagination.total} total entries — all admin actions recorded here.</div>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(20,38,79,0.08)', overflow: 'hidden' }}>
        {/* Loading skeleton */}
        {loading ? (
          <div style={{ padding: '24px 28px' }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, paddingBottom: 20, marginBottom: 20, borderBottom: i < 7 ? '1px solid #F1F5F9' : 'none' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#E2E8F0', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: 14, width: '30%', background: '#E2E8F0', borderRadius: 6, marginBottom: 8 }} />
                  <div style={{ height: 12, width: '60%', background: '#F1F5F9', borderRadius: 6 }} />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.5} strokeLinecap="round" width={32} height={32}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#14264F', marginBottom: 6 }}>No activity yet</div>
            <div style={{ fontSize: 14, color: '#94A3B8' }}>Admin actions will appear here as they happen.</div>
          </div>
        ) : (
          <div style={{ padding: '8px 28px 0' }}>
            {items.map((item, idx) => {
              const { bg, color } = getActionStyle(item.action);
              const ini = initials(item.admin?.fullName);
              const isLast = idx === items.length - 1;
              return (
                <div key={item.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, paddingTop: 18, paddingBottom: 18, borderBottom: isLast ? 'none' : '1px solid #F1F5F9', position: 'relative' }}>
                  {/* Timeline dot */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: bg, color, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ini}</div>
                    {!isLast && <div style={{ width: 2, flex: 1, minHeight: 16, background: '#F1F5F9', marginTop: 4 }} />}
                  </div>
                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, fontSize: 13.5, color: '#14264F' }}>{item.admin?.fullName || 'System'}</span>
                      <span style={{ padding: '2px 9px', borderRadius: 100, fontSize: 11, fontWeight: 700, background: bg, color }}>{item.action}</span>
                      <span style={{ fontSize: 12, color: '#94A3B8', marginLeft: 'auto', whiteSpace: 'nowrap' }}>{formatRelative(item.createdAt)}</span>
                    </div>
                    <div style={{ fontSize: 13.5, color: '#55657D', marginBottom: 4 }}>{item.description || '—'}</div>
                    <div style={{ fontSize: 11.5, color: '#94A3B8', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <span>{new Date(item.createdAt).toLocaleString()}</span>
                      {item.ipAddress && <span>IP: {item.ipAddress}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', borderTop: '1px solid #E2E8F0', flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 13, color: '#55657D' }}>Page {pagination.page} of {pagination.totalPages} ({pagination.total} entries)</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 36, padding: '0 14px', border: '1.5px solid #E2E8F0', borderRadius: 7, background: '#fff', color: page > 1 ? '#14264F' : '#94A3B8', cursor: page > 1 ? 'pointer' : 'not-allowed', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}>
                ← Prev
              </button>
              <button disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 36, padding: '0 14px', border: '1.5px solid #E2E8F0', borderRadius: 7, background: '#fff', color: page < pagination.totalPages ? '#14264F' : '#94A3B8', cursor: page < pagination.totalPages ? 'pointer' : 'not-allowed', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}>
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
