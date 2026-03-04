import { useEffect, useRef } from 'react'

// ── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 16, color = 'white' }) {
  return (
    <span style={{
      display: 'inline-block', width: size, height: size,
      border: `2px solid ${color}33`, borderTop: `2px solid ${color}`,
      borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0,
    }} />
  )
}

// ── Score Ring ───────────────────────────────────────────────────────────────
export function ScoreRing({ score, size = 130 }) {
  const r = size * 0.38
  const circ = 2 * Math.PI * r
  const fill = (score / 100) * circ
  const color = score >= 85 ? '#22c55e' : score >= 70 ? '#f59e0b' : score >= 50 ? '#f97316' : '#ef4444'
  const grade =
    score >= 95 ? 'A+' : score >= 90 ? 'A' : score >= 85 ? 'A-' :
    score >= 80 ? 'B+' : score >= 75 ? 'B' : score >= 70 ? 'B-' :
    score >= 65 ? 'C+' : score >= 60 ? 'C' : score >= 50 ? 'D' : 'F'

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1e293b" strokeWidth={size * 0.09} />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
          strokeWidth={size * 0.09} strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(.4,0,.2,1)' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: size * 0.22, fontWeight: 800, color, fontFamily: "'Space Mono', monospace", lineHeight: 1 }}>
          {score}
        </span>
        <span style={{ fontSize: size * 0.12, color: '#94a3b8', fontFamily: "'Space Mono', monospace" }}>
          {grade}
        </span>
      </div>
    </div>
  )
}

// ── Section Bar ──────────────────────────────────────────────────────────────
export function SectionBar({ label, score, max, feedback }) {
  const pct = (score / max) * 100
  const color = pct >= 80 ? '#22c55e' : pct >= 55 ? '#f59e0b' : '#ef4444'
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 13, color: '#cbd5e1' }}>{label}</span>
        <span style={{ fontSize: 13, color, fontFamily: "'Space Mono', monospace", fontWeight: 700 }}>
          {score}/{max}
        </span>
      </div>
      <div style={{ height: 6, background: '#1e293b', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`, background: color, borderRadius: 4,
          transition: 'width 1.2s cubic-bezier(.4,0,.2,1)',
        }} />
      </div>
      {feedback && (
        <p style={{ fontSize: 12, color: '#475569', marginTop: 4, lineHeight: 1.5 }}>{feedback}</p>
      )}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ text, variant = 'default' }) {
  const bg = variant === 'found' ? '#14532d88' : variant === 'missing' ? '#7f1d1d88' : '#1e293b'
  return (
    <span style={{
      display: 'inline-block', padding: '3px 10px', borderRadius: 20,
      background: bg, color: '#e2e8f0', fontSize: 12,
      margin: '3px 4px 3px 0', fontFamily: "'Space Mono', monospace",
    }}>
      {text}
    </span>
  )
}

// ── Priority Tag ─────────────────────────────────────────────────────────────
export function PriorityTag({ priority }) {
  const map = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#22c55e' }
  const c = map[priority] || '#64748b'
  return (
    <span style={{
      padding: '2px 8px', borderRadius: 4,
      background: c + '22', color: c,
      fontSize: 11, fontWeight: 700, fontFamily: "'Space Mono', monospace",
      border: `1px solid ${c}44`, flexShrink: 0,
    }}>
      {priority}
    </span>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style = {}, accent = false }) {
  return (
    <div style={{
      background: '#0f172a',
      border: `1px solid ${accent ? '#6366f133' : '#1e293b'}`,
      borderRadius: 16, padding: 24, ...style,
    }}>
      {children}
    </div>
  )
}

// ── Section Title ─────────────────────────────────────────────────────────────
export function SectionTitle({ icon, children, sub }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {icon && <span style={{ fontSize: 18 }}>{icon}</span>}
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', fontFamily: "'Syne', sans-serif" }}>
          {children}
        </h2>
      </div>
      {sub && <p style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>{sub}</p>}
    </div>
  )
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = 'primary', disabled, style = {}, loading }) {
  const base = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: '12px 24px', borderRadius: 10, border: 'none',
    fontSize: 14, fontWeight: 700, cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'opacity 0.2s, transform 0.1s', fontFamily: 'inherit',
    opacity: disabled ? 0.6 : 1,
  }
  const variants = {
    primary: { background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', color: '#fff' },
    green:   { background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#fff' },
    ghost:   { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155' },
    danger:  { background: '#ef444411', color: '#fca5a5', border: '1px solid #ef444433' },
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      style={{ ...base, ...variants[variant], ...style }}
    >
      {loading && <Spinner />}
      {children}
    </button>
  )
}

// ── Textarea ──────────────────────────────────────────────────────────────────
export function Textarea({ value, onChange, placeholder, minHeight = 200, readOnly }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange?.(e.target.value)}
      placeholder={placeholder}
      readOnly={readOnly}
      style={{
        width: '100%', minHeight, background: '#020817',
        border: '1px solid #1e293b', borderRadius: 10, padding: 14,
        color: readOnly ? '#64748b' : '#e2e8f0', fontSize: 12.5,
        fontFamily: "'Space Mono', monospace", resize: 'vertical',
        outline: 'none', lineHeight: 1.75, boxSizing: 'border-box',
        transition: 'border-color 0.2s',
      }}
      onFocus={e => { if (!readOnly) e.target.style.borderColor = '#6366f155' }}
      onBlur={e => { e.target.style.borderColor = '#1e293b' }}
    />
  )
}

// ── Compat Check Item ─────────────────────────────────────────────────────────
export function CompatItem({ label, value, isIssue }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '9px 0', borderBottom: '1px solid #1e293b',
    }}>
      <span style={{ fontSize: 13, color: '#94a3b8' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 700, color: isIssue ? '#ef4444' : '#22c55e' }}>
        {isIssue ? '✗' : '✓'}
      </span>
    </div>
  )
}
