import { useToast } from '../context/ToastContext';

const TYPE_STYLES = {
  success: {
    bg: '#F0FDF4', borderColor: '#86EFAC', accentColor: '#16A34A',
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" width={12} height={12}><polyline points="20 6 9 17 4 12"/></svg>,
  },
  error: {
    bg: '#FEF2F2', borderColor: '#FCA5A5', accentColor: '#DC2626',
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" width={12} height={12}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  },
  warning: {
    bg: '#FFFBEB', borderColor: '#FCD34D', accentColor: '#B45309',
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" width={12} height={12}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  },
  info: {
    bg: '#EFF6FF', borderColor: '#93C5FD', accentColor: '#1D4ED8',
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" width={12} height={12}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  },
};

export default function ToastContainer() {
  const ctx = useToast();
  if (!ctx) return null;
  const { toasts, dismiss } = ctx;

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column-reverse',
        gap: 10,
        pointerEvents: 'none',
        maxWidth: 380,
        width: 'calc(100vw - 48px)',
      }}
    >
      {toasts.map((t) => {
        const s = TYPE_STYLES[t.type] || TYPE_STYLES.info;
        return (
          <div
            key={t.id}
            role="alert"
            style={{
              pointerEvents: 'auto',
              background: s.bg,
              border: `1px solid ${s.borderColor}`,
              borderLeft: `4px solid ${s.accentColor}`,
              borderRadius: 10,
              padding: '12px 14px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
              transform: t.leaving ? 'translateX(calc(100% + 32px))' : 'translateX(0)',
              opacity: t.leaving ? 0 : 1,
              transition: 'transform 0.3s cubic-bezier(0.4,0,1,1), opacity 0.3s ease',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 22, height: 22, borderRadius: '50%',
                background: s.accentColor, color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, marginTop: 1,
              }}
            >
              {s.icon}
            </span>
            <span style={{ flex: 1, fontSize: 13.5, color: '#1E293B', lineHeight: 1.5, wordBreak: 'break-word' }}>
              {t.message}
            </span>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 0, lineHeight: 1, flexShrink: 0, display: 'flex', alignItems: 'center', marginTop: 2, fontFamily: 'inherit' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={15} height={15}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}
