import { Loader2 } from 'lucide-react'

// ─── Button ───────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', loading, className = '', style: styleProp = {}, ...props }) {
  const baseStyle = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, fontWeight: 500, borderRadius: 8, cursor: 'pointer',
    transition: 'all 0.15s', border: '1px solid transparent',
    fontFamily: 'var(--font-body)', fontSize: 14, lineHeight: 1,
    opacity: (loading || props.disabled) ? 0.5 : 1,
    pointerEvents: (loading || props.disabled) ? 'none' : 'auto',
  }
  const sizeStyle = {
    sm: { padding: '6px 12px', fontSize: 13 },
    md: { padding: '10px 18px' },
    lg: { padding: '12px 24px', fontSize: 15 },
  }[size] || {}

  const variantStyle = {
    primary: {
      background: 'var(--accent)', color: 'var(--bg)', borderColor: 'transparent',
    },
    secondary: {
      background: 'var(--bg-elevated)', color: 'var(--text)', borderColor: 'var(--border)',
    },
    danger: {
      background: 'rgba(248,113,113,0.1)', color: '#f87171', borderColor: 'rgba(248,113,113,0.3)',
    },
    ghost: {
      background: 'transparent', color: 'var(--text-secondary)', borderColor: 'transparent',
    },
  }[variant] || {}

  return (
    <button
      style={{ ...baseStyle, ...sizeStyle, ...variantStyle, ...styleProp }}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />}
      {children}
    </button>
  )
}

// ─── Input ────────────────────────────────────────────────
export function Input({ label, error, className = '', ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {label}
        </label>
      )}
      <input
        style={{
          background: 'var(--bg-elevated)',
          border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-sm)',
          color: 'var(--text)',
          padding: '10px 14px',
          fontSize: '14px',
          outline: 'none',
          transition: 'border-color 0.15s',
          width: '100%',
        }}
        onFocus={(e) => { e.target.style.borderColor = error ? 'var(--danger)' : 'var(--accent)' }}
        onBlur={(e) => { e.target.style.borderColor = error ? 'var(--danger)' : 'var(--border)' }}
        {...props}
      />
      {error && <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>}
    </div>
  )
}

// ─── Card ─────────────────────────────────────────────────
export function Card({ children, className = '', style = {} }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: '24px',
      ...style,
    }} className={className}>
      {children}
    </div>
  )
}

// ─── Badge ────────────────────────────────────────────────
export function Badge({ children, color = 'green', style }) {
  const colors = {
    green: { bg: 'rgba(74,222,128,0.1)', color: '#4ade80', border: 'rgba(74,222,128,0.2)' },
    red: { bg: 'rgba(248,113,113,0.1)', color: '#f87171', border: 'rgba(248,113,113,0.2)' },
    yellow: { bg: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: 'rgba(251,191,36,0.2)' },
    gray: { bg: 'rgba(134,169,142,0.1)', color: '#86a98e', border: 'rgba(134,169,142,0.2)' },
    blue: { bg: 'rgba(96,165,250,0.1)', color: '#60a5fa', border: 'rgba(96,165,250,0.2)' },
  }
  const c = colors[color] || colors.gray
  return (
    <span style={{
      display: 'inline-block',
      whiteSpace: 'nowrap',
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      borderRadius: '20px',
      padding: '2px 10px',
      fontSize: '12px',
      fontWeight: 500,
      ...style,
    }}>
      {children}
    </span>
  )
}

// ─── Spinner ──────────────────────────────────────────────
export function Spinner({ size = 20 }) {
  return <Loader2 size={size} className="spin" style={{ color: 'var(--accent)' }} />
}

// ─── Empty State ──────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '60px 20px', gap: '12px', textAlign: 'center',
    }}>
      {Icon && <Icon size={40} style={{ color: 'var(--text-muted)', marginBottom: 4 }} />}
      <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{title}</p>
      {description && <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{description}</p>}
    </div>
  )
}

// ─── Pagination ───────────────────────────────────────────
export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginTop: 24 }}>
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 0}
        style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text-secondary)', cursor: page === 0 ? 'not-allowed' : 'pointer', opacity: page === 0 ? 0.4 : 1 }}
      >← Prev</button>
      <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{page + 1} / {totalPages}</span>
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages - 1}
        style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text-secondary)', cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer', opacity: page >= totalPages - 1 ? 0.4 : 1 }}
      >Next →</button>
    </div>
  )
}

// ─── Modal ────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: 28,
          width: '100%',
          maxWidth: 480,
          maxHeight: '90vh',
          overflowY: 'auto',
          animation: 'fadeUp 0.2s ease',
        }}
      >
        {title && (
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 20 }}>
            {title}
          </h3>
        )}
        {children}
      </div>
    </div>
  )
}

// ─── Section Header ───────────────────────────────────────
export function SectionHeader({ title, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>{title}</h2>
      {action}
    </div>
  )
}
