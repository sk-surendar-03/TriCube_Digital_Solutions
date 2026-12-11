import { useEffect, useState, useCallback, useRef } from 'react';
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

const STATUS_ICON_BG = {
  New: 'rgba(59,130,246,0.1)',
  Contacted: 'rgba(139,92,246,0.1)',
  'In Progress': 'rgba(245,158,11,0.1)',
  Converted: 'rgba(16,185,129,0.1)',
  Closed: 'rgba(107,114,128,0.1)',
};

function SkeletonRow() {
  const shimmer = { background: 'linear-gradient(90deg,#f0f4f9 25%,#e2e8f0 50%,#f0f4f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite', borderRadius: 4 };
  return (
    <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
      {[80, 120, 90, 80, 72].map((w, i) => (
        <td key={i} style={{ padding: '14px 16px' }}>
          <div style={{ ...shimmer, height: 14, width: w, borderRadius: 4 }} />
        </td>
      ))}
    </tr>
  );
}

function StatCard({ label, value, color, bgColor, to, icon }) {
  const inner = (
    <div style={{ background: '#fff', borderRadius: 16, padding: '22px 20px', borderTop: `4px solid ${color}`, boxShadow: '0 2px 8px rgba(20,38,79,0.08)', cursor: to ? 'pointer' : 'default', transition: 'transform 0.15s, box-shadow 0.15s', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: bgColor || 'rgba(20,38,79,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </div>
      </div>
      <div style={{ fontSize: 32, fontWeight: 800, color: '#14264F', letterSpacing: '-0.03em', lineHeight: 1 }}>{value ?? '—'}</div>
      <div style={{ fontSize: 12.5, color: '#55657D', fontWeight: 500, marginTop: 4 }}>{label}</div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} style={{ textDecoration: 'none', display: 'block' }} aria-label={`${label}: ${value ?? 0}`}
        onMouseEnter={(e) => { e.currentTarget.firstChild.style.transform = 'translateY(-2px)'; e.currentTarget.firstChild.style.boxShadow = '0 4px 16px rgba(20,38,79,0.12)'; }}
        onMouseLeave={(e) => { e.currentTarget.firstChild.style.transform = ''; e.currentTarget.firstChild.style.boxShadow = '0 2px 8px rgba(20,38,79,0.08)'; }}
      >
        {inner}
      </Link>
    );
  }
  return inner;
}

const SvgIcon = ({ children, color }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={20} height={20}>
    {children}
  </svg>
);

const STAT_ICONS = {
  'Total Enquiries': <SvgIcon color="#14264F"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></SvgIcon>,
  New: <SvgIcon color="#3B82F6"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></SvgIcon>,
  Contacted: <SvgIcon color="#8B5CF6"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 11.5" /></SvgIcon>,
  'In Progress': <SvgIcon color="#F59E0B"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></SvgIcon>,
  Converted: <SvgIcon color="#10B981"><polyline points="20 6 9 17 4 12" /></SvgIcon>,
  Closed: <SvgIcon color="#6B7280"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></SvgIcon>,
};

export default function DashboardPage() {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const mountedRef = useRef(true);

  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);

  const fetchSummary = useCallback(async ({ isRefresh = false } = {}) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setLoadError('');
    try {
      const res = await api.get('/api/dashboard/summary');
      if (!mountedRef.current) return;
      setData(res.data);
      if (isRefresh) toast.success('Dashboard refreshed.');
    } catch (err) {
      if (!mountedRef.current) return;
      if (err.status === 401) return;
      setLoadError(err.message || 'Could not load dashboard data.');
      toast.error('Dashboard data failed to load. Please retry.');
    } finally {
      if (!mountedRef.current) return;
      setLoading(false);
      setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => { fetchSummary(); }, [fetchSummary]);

  const busy = loading || refreshing;

  const shimmer = { background: 'linear-gradient(90deg,#f0f4f9 25%,#e2e8f0 50%,#f0f4f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite', borderRadius: 4 };

  return (
    <div>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>

      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: '#E6F4F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1F7A6E" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>Dashboard</div>
            <div style={{ fontSize: 13.5, color: '#55657D', marginTop: 3 }}>Overview of contact enquiries</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => fetchSummary({ isRefresh: Boolean(data) })}
          disabled={busy}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 20px', background: '#fff', color: busy ? '#94A3B8' : '#14264F', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: busy ? 'not-allowed' : 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={15} height={15}>
            <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {/* Load Error */}
      {loadError && (
        <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B', padding: '14px 18px', borderRadius: 8, marginBottom: 20, fontSize: 13.5 }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth={2} width={18} height={18} style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <div style={{ flex: 1 }}>{loadError}</div>
          <button type="button" onClick={() => fetchSummary({ isRefresh: Boolean(data) })} disabled={busy}
            style={{ padding: '5px 14px', background: '#DC2626', color: '#fff', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>
            Retry
          </button>
        </div>
      )}

      {/* Stat Cards skeleton */}
      {loading && !data && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 16, marginBottom: 28 }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: 16, padding: '22px 20px', borderTop: '4px solid #E2E8F0', boxShadow: '0 2px 8px rgba(20,38,79,0.08)' }}>
              <div style={{ ...shimmer, width: 40, height: 40, borderRadius: 10, marginBottom: 12 }} />
              <div style={{ ...shimmer, width: 60, height: 32, marginBottom: 8 }} />
              <div style={{ ...shimmer, width: 100, height: 12 }} />
            </div>
          ))}
        </div>
      )}

      {data && (
        <>
          {/* Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 16, marginBottom: 28 }}>
            <StatCard
              label="Total Enquiries"
              value={data.total}
              color="#14264F"
              bgColor="rgba(20,38,79,0.08)"
              to="/admin/enquiries"
              icon={STAT_ICONS['Total Enquiries']}
            />
            {Object.entries(data.byStatus || {}).map(([status, count]) => (
              <StatCard
                key={status}
                label={status}
                value={count}
                color={STATUS_COLORS[status] || '#64748B'}
                bgColor={STATUS_ICON_BG[status] || 'rgba(107,114,128,0.1)'}
                icon={STAT_ICONS[status] || null}
              />
            ))}
          </div>

          {/* Recent Enquiries */}
          <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(20,38,79,0.08)', border: '1px solid rgba(226,232,240,0.6)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#14264F' }}>Recent Enquiries</span>
              <Link to="/admin/enquiries" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 34, padding: '0 14px', border: '1.5px solid #E2E8F0', borderRadius: 8, background: '#fff', color: '#14264F', fontSize: 12.5, fontWeight: 600, textDecoration: 'none', transition: 'all 0.15s' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#F1F5F9'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; }}
              >
                View All →
              </Link>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
                    {['Name', 'Type', 'Status', 'Date', ''].map((h) => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11.5, fontWeight: 700, color: '#55657D', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {!data.recentEnquiries?.length ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '40px 16px', textAlign: 'center' }}>
                        <div style={{ color: '#94A3B8', fontSize: 14 }}>No enquiries yet.</div>
                      </td>
                    </tr>
                  ) : data.recentEnquiries.map((e) => {
                    const c = STATUS_COLORS[e.status] || '#6B7280';
                    return (
                      <tr key={e.id} style={{ borderBottom: '1px solid #F1F5F9', transition: 'background 0.1s' }}
                        onMouseEnter={(el) => { el.currentTarget.style.background = '#F8FAFC'; }}
                        onMouseLeave={(el) => { el.currentTarget.style.background = ''; }}
                      >
                        <td style={{ padding: '14px 16px', fontWeight: 600, color: '#14264F', whiteSpace: 'nowrap' }}>
                          <Link to={`/admin/enquiries/${e.id}`} style={{ color: '#14264F', textDecoration: 'none' }}>{e.fullName}</Link>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#55657D', whiteSpace: 'nowrap' }}>{e.enquiryType}</td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                          <span style={{ background: `${c}20`, color: c, padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em' }}>{e.status}</span>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#94A3B8', fontSize: 13, whiteSpace: 'nowrap' }}>
                          {new Date(e.submittedAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <Link to={`/admin/enquiries/${e.id}`}
                            style={{ display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 10px', border: '1.5px solid #E2E8F0', borderRadius: 6, background: '#fff', color: '#55657D', fontSize: 12, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', transition: 'all 0.15s' }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1F7A6E'; e.currentTarget.style.color = '#1F7A6E'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#55657D'; }}
                          >
                            View →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
