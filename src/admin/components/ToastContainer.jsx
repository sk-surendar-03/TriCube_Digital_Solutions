import { useToast } from '../context/ToastContext';

const TYPE_STYLES = {
  success: { bg: '#F0FDF4', borderColor: '#86EFAC', accentColor: '#16A34A', icon: '✓' },
  error:   { bg: '#FEF2F2', borderColor: '#FCA5A5', accentColor: '#DC2626', icon: '✕' },
  warning: { bg: '#FFFBEB', borderColor: '#FCD34D', accentColor: '#B45309', icon: '!' },
  info:    { bg: '#EFF6FF', borderColor: '#93C5FD', accentColor: '#1D4ED8', icon: 'i' },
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
        top: '20px',
        right: '20px',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        pointerEvents: 'none',
        maxWidth: '400px',
        width: 'calc(100vw - 40px)',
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
              borderRadius: '10px',
              padding: '12px 14px 12px 14px',
              boxShadow: '0 4px 24px rgba(0,0,0,0.13)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
              transform: t.leaving ? 'translateX(calc(100% + 24px))' : 'translateX(0)',
              opacity: t.leaving ? 0 : 1,
              transition: 'transform 0.3s cubic-bezier(0.4,0,1,1), opacity 0.3s ease',
            }}
          >
            {/* Icon badge */}
            <span
              aria-hidden="true"
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                background: s.accentColor,
                color: '#fff',
                fontSize: '11px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '1px',
              }}
            >
              {s.icon}
            </span>

            {/* Message */}
            <span style={{ flex: 1, fontSize: '14px', color: '#1E293B', lineHeight: 1.5, wordBreak: 'break-word' }}>
              {t.message}
            </span>

            {/* Dismiss */}
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#94A3B8',
                fontSize: '18px',
                padding: '0',
                lineHeight: 1,
                flexShrink: 0,
                marginTop: '-1px',
                fontFamily: 'inherit',
              }}
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
