import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAdmin } from '../hooks/useAdmin';

const MOBILE_BP = 768;
const isMobileNow = () => typeof window !== 'undefined' && window.innerWidth < MOBILE_BP;

// SVG icon components (stroke-based, 20×20)
const Icon = ({ d, viewBox = '0 0 24 24', children, ...rest }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox={viewBox}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    width={20}
    height={20}
    style={{ flexShrink: 0 }}
    {...rest}
  >
    {children}
  </svg>
);

const DashIcon = () => (
  <Icon><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></Icon>
);
const EnqIcon = () => (
  <Icon><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></Icon>
);
const ShareIcon = () => (
  <Icon><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></Icon>
);
const StarIcon = () => (
  <Icon><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></Icon>
);
const UsersIcon = () => (
  <Icon><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></Icon>
);
const ActivityIcon = () => (
  <Icon><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></Icon>
);
const ProfileIcon = () => (
  <Icon><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Icon>
);
const MenuIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={20} height={20}>
    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);
const LogoutSvg = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={14} height={14}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);
const TriCubeLogo = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={20} height={20}>
    <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
  </svg>
);

const NAV = [
  { section: 'Main' },
  { to: '/admin/dashboard', label: 'Dashboard', Icon: DashIcon },
  { to: '/admin/enquiries', label: 'Enquiries', Icon: EnqIcon },
  null,
  { section: 'Content' },
  { to: '/admin/social-media', label: 'Social Media', Icon: ShareIcon },
  { to: '/admin/promotion', label: 'Promotion', Icon: StarIcon },
  { to: '/admin/clients', label: 'Clients', Icon: UsersIcon },
  null,
  { section: 'System' },
  { to: '/admin/activity', label: 'Activity Log', Icon: ActivityIcon },
  { to: '/admin/profile', label: 'Profile', Icon: ProfileIcon },
];

const C = {
  navy: '#14264F',
  teal: '#1F7A6E',
  bg: '#F0F4F9',
  border: '#E2E8F0',
  textSecondary: '#55657D',
};

const SIDEBAR_W = 240;
const SIDEBAR_COLLAPSED = 64;
const SIDEBAR_MOBILE = 280;
const HEADER_H = 64;

function getInitials(name) {
  if (!name) return 'A';
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
}

export default function AdminLayout({ children }) {
  const { admin, logout } = useAdmin();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState(isMobileNow);
  const [collapsed, setCollapsed] = useState(false); // desktop collapse
  const [drawerOpen, setDrawerOpen] = useState(false); // mobile drawer
  const prevMobileRef = useRef(mobile);

  useEffect(() => {
    const onResize = () => {
      const m = isMobileNow();
      if (m !== prevMobileRef.current) {
        prevMobileRef.current = m;
        setMobile(m);
        if (!m) setDrawerOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/admin', { replace: true });
  };

  const toggleSidebar = () => {
    if (mobile) {
      setDrawerOpen((v) => !v);
    } else {
      setCollapsed((v) => !v);
    }
  };

  const closeMobileDrawer = () => setDrawerOpen(false);

  const sidebarWidth = mobile ? SIDEBAR_MOBILE : (collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_W);

  const sidebarStyle = {
    width: `${sidebarWidth}px`,
    minWidth: `${sidebarWidth}px`,
    background: C.navy,
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    overflow: 'hidden',
    transition: mobile ? 'transform 0.25s ease' : 'width 0.25s ease, min-width 0.25s ease',
    zIndex: 100,
    ...(mobile ? {
      position: 'fixed',
      top: 0,
      left: 0,
      bottom: 0,
      transform: drawerOpen ? 'translateX(0)' : 'translateX(-100%)',
      boxShadow: drawerOpen ? '8px 0 32px rgba(15,23,42,0.25)' : 'none',
    } : {}),
  };

  const initials = getInitials(admin?.fullName || admin?.username);
  const displayName = admin?.fullName || admin?.username || 'Admin';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Plus Jakarta Sans', system-ui, Arial, sans-serif", background: C.bg, position: 'relative' }}>

      {/* Mobile backdrop */}
      {mobile && drawerOpen && (
        <div
          onClick={closeMobileDrawer}
          aria-hidden="true"
          style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(2px)', zIndex: 90 }}
        />
      )}

      {/* SIDEBAR */}
      <aside style={sidebarStyle} aria-hidden={mobile && !drawerOpen}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto', overflowX: 'hidden' }}>

          {/* Brand */}
          <div style={{ padding: collapsed && !mobile ? '14px 0' : '16px 20px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, justifyContent: collapsed && !mobile ? 'center' : 'flex-start' }}>
            <img
              src="/assets/tricube-emblem.png"
              alt="TriCube"
              style={{ width: collapsed && !mobile ? 36 : 36, height: collapsed && !mobile ? 36 : 36, objectFit: 'contain', flexShrink: 0 }}
            />
            {(!collapsed || mobile) && (
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>TriCube Admin</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', whiteSpace: 'nowrap', marginTop: 1 }}>Digital Solutions</div>
              </div>
            )}
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto', overflowX: 'hidden' }} aria-label="Admin navigation">
            {NAV.map((item, i) => {
              if (item === null) {
                return (
                  <div key={`divider-${i}`} style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: collapsed && !mobile ? '6px 12px' : '6px 20px' }} />
                );
              }
              if (item.section) {
                if (collapsed && !mobile) return null;
                return (
                  <div key={item.section} style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '12px 20px 6px' }}>
                    {item.section}
                  </div>
                );
              }
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => { if (mobile) closeMobileDrawer(); }}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: collapsed && !mobile ? '11px 0' : '11px 20px',
                    justifyContent: collapsed && !mobile ? 'center' : 'flex-start',
                    color: isActive ? '#8FD8CB' : 'rgba(255,255,255,0.65)',
                    textDecoration: 'none',
                    fontSize: 13.5,
                    fontWeight: isActive ? 600 : 500,
                    background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
                    borderLeft: isActive ? '3px solid #1F7A6E' : '3px solid transparent',
                    transition: 'all 0.15s',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                  })}
                >
                  <item.Icon />
                  {(!collapsed || mobile) && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>

          {/* Footer */}
          <div style={{ padding: collapsed && !mobile ? '16px 0' : '16px 20px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', alignItems: collapsed && !mobile ? 'center' : 'stretch', gap: 10, flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: C.teal, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                {initials}
              </div>
              {(!collapsed || mobile) && (
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayName}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>Super Admin</div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                width: collapsed && !mobile ? 36 : '100%',
                height: 36,
                background: 'rgba(255,255,255,0.07)',
                color: 'rgba(255,255,255,0.65)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: collapsed && !mobile ? '50%' : 6,
                fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(220,38,38,0.15)'; e.currentTarget.style.borderColor = 'rgba(220,38,38,0.3)'; e.currentTarget.style.color = '#FCA5A5'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'rgba(255,255,255,0.65)'; }}
            >
              <LogoutSvg />
              {(!collapsed || mobile) && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        {/* Header */}
        <header style={{ height: HEADER_H, background: '#fff', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', padding: mobile ? '0 14px' : '0 24px', gap: 12, flexShrink: 0, boxShadow: '0 1px 3px rgba(20,38,79,0.06)' }}>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            style={{ width: 36, height: 36, borderRadius: 6, background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.navy, flexShrink: 0 }}
            onMouseEnter={(e) => { e.currentTarget.style.background = C.bg; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            <MenuIcon />
          </button>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ background: C.bg, color: C.textSecondary, padding: '4px 10px', borderRadius: 100, fontSize: 12, fontWeight: 600 }}>
              {displayName}
            </span>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: C.teal, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, border: '2px solid #E6F4F2', cursor: 'default', flexShrink: 0 }}>
              {initials}
            </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: mobile ? '16px' : '28px' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
