import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAdmin } from '../hooks/useAdmin';

const MOBILE_BREAKPOINT = 768;
const checkIsMobile = () => typeof window !== 'undefined' && window.innerWidth < MOBILE_BREAKPOINT;

const NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: '▦' },
  { to: '/admin/enquiries', label: 'Enquiries', icon: '✉' },
  null, // divider
  { to: '/admin/social-media', label: 'Social Media', icon: '◎' },
  { to: '/admin/promotion', label: 'Promotion', icon: '★' },
  { to: '/admin/clients', label: 'Clients', icon: '◈' },
  null, // divider
  { to: '/admin/activity', label: 'Activity Log', icon: '◷' },
  { to: '/admin/profile', label: 'Profile', icon: '◉' },
];

const S = {
  root: { display: 'flex', minHeight: '100vh', fontFamily: "'Plus Jakarta Sans', Arial, sans-serif", background: '#F0F4F9' },
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.45)',
    zIndex: 40,
  },
  sidebar: (open, isMobile) => isMobile ? ({
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    width: '240px',
    maxWidth: '80vw',
    background: '#14264F',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    transform: open ? 'translateX(0)' : 'translateX(-100%)',
    visibility: open ? 'visible' : 'hidden',
    transition: 'transform 0.25s ease, visibility 0.25s ease',
    zIndex: 50,
    boxShadow: open ? '8px 0 30px rgba(15, 23, 42, 0.25)' : 'none',
    overflowY: 'auto',
  }) : ({
    width: open ? '220px' : '0',
    minWidth: open ? '220px' : '0',
    overflow: 'hidden',
    background: '#14264F',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    transition: 'min-width 0.25s ease, width 0.25s ease',
    flexShrink: 0,
    position: 'relative',
    zIndex: 10,
  }),
  sidebarInner: { padding: '24px 0', display: 'flex', flexDirection: 'column', height: '100%' },
  brand: {
    padding: '0 20px 24px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '8px',
  },
  brandName: { fontSize: '15px', fontWeight: 700, color: '#fff', letterSpacing: '0.03em', whiteSpace: 'nowrap' },
  brandSub: { fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px', whiteSpace: 'nowrap' },
  closeBtn: {
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.18)',
    borderRadius: '6px',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '14px',
    lineHeight: 1,
    padding: '6px 8px',
    flexShrink: 0,
  },
  navLink: (active) => ({
    display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 20px',
    color: active ? '#8FD8CB' : 'rgba(255,255,255,0.75)',
    textDecoration: 'none', fontSize: '14px', fontWeight: active ? 600 : 400,
    background: active ? 'rgba(255,255,255,0.08)' : 'transparent',
    borderLeft: active ? '3px solid #1F7A6E' : '3px solid transparent',
    transition: 'all 0.15s ease', whiteSpace: 'nowrap',
  }),
  logoutBtn: {
    margin: '12px 20px 0', padding: '9px 14px', background: 'rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, textAlign: 'left',
  },
  main: { flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, width: '100%' },
  header: (isMobile) => ({
    background: '#fff', padding: isMobile ? '0 16px' : '0 24px', height: '60px', display: 'flex',
    alignItems: 'center', justifyContent: 'space-between', gap: '12px',
    borderBottom: '1px solid #E2E8F0', flexShrink: 0,
  }),
  menuBtn: {
    background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px',
    color: '#14264F', padding: '4px 8px',
  },
  adminName: { fontSize: '14px', color: '#55657D', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  content: (isMobile) => ({ flex: 1, padding: isMobile ? '20px 16px' : '28px 24px', overflowY: 'auto', minWidth: 0 }),
};

export default function AdminLayout({ children }) {
  const { admin, logout } = useAdmin();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(checkIsMobile);
  const [sidebarOpen, setSidebarOpen] = useState(() => !checkIsMobile());
  const prevIsMobileRef = useRef(isMobile);

  useEffect(() => {
    const handleResize = () => {
      const mobile = checkIsMobile();
      setIsMobile(mobile);
      if (mobile !== prevIsMobileRef.current) {
        prevIsMobileRef.current = mobile;
        setSidebarOpen(!mobile);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/admin', { replace: true });
  };

  return (
    <div style={S.root}>
      {isMobile && sidebarOpen && (
        <div style={S.backdrop} onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      <aside style={S.sidebar(sidebarOpen, isMobile)} aria-hidden={isMobile && !sidebarOpen}>
        <div style={S.sidebarInner}>
          <div style={S.brand}>
            <div>
              <div style={S.brandName}>TriCube Admin</div>
              <div style={S.brandSub}>Digital Solutions</div>
            </div>
            {isMobile && (
              <button
                type="button"
                style={S.closeBtn}
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                ✕
              </button>
            )}
          </div>
          <nav aria-label="Admin navigation">
            {NAV.map((item, i) =>
              item === null ? (
                <div key={`div-${i}`} style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '8px 20px' }} />
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => { if (isMobile) setSidebarOpen(false); }}
                  style={({ isActive }) => S.navLink(isActive)}
                >
                  <span style={{ fontSize: '14px', width: '20px', textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
                  {item.label}
                </NavLink>
              )
            )}
          </nav>
          <div style={{ marginTop: 'auto' }}>
            <button type="button" style={S.logoutBtn} onClick={handleLogout}>⟵ Logout</button>
          </div>
        </div>
      </aside>

      <div style={S.main}>
        <header style={S.header(isMobile)}>
          <button
            type="button"
            style={S.menuBtn}
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
          >
            ☰
          </button>
          <span style={S.adminName}>{admin?.fullName || admin?.username || 'Admin'}</span>
        </header>
        <main style={S.content(isMobile)}>{children}</main>
      </div>
    </div>
  );
}
