import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi, userApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { Input, Button, Card } from '../ui'
import toast from 'react-hot-toast'
import { Pill } from 'lucide-react'

function AuthShell({ title, subtitle, children }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      {/* Background glow */}
      <div style={{
        position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)',
        width: 600, height: 400, borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(74,222,128,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{ width: '100%', maxWidth: 420 }} className="page-enter">
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 16,
          }}>
            <div style={{
              width: 42, height: 42, borderRadius: 12,
              background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Pill size={20} color="var(--bg)" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24 }}>MediTrack</span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>{title}</h1>
          {subtitle && <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{subtitle}</p>}
        </div>
        <Card>{children}</Card>
      </div>
    </div>
  )
}

// ─── Login ────────────────────────────────────────────────
export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await authApi.login(form)
      const tokens = data.data
      // Fetch profile with the new token
      localStorage.setItem('accessToken', tokens.accessToken)
      localStorage.setItem('refreshToken', tokens.refreshToken)
      const { data: me } = await userApi.getMe()
      login(tokens, me.data)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Sign in" subtitle="Track your medications with confidence">
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Input label="Email" type="email" placeholder="you@example.com" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <Input label="Password" type="password" placeholder="••••••••" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <div style={{ textAlign: 'right', marginTop: -8 }}>
          <Link to="/forgot-password" style={{ fontSize: 13, color: 'var(--accent)' }}>Forgot password?</Link>
        </div>
        <Button type="submit" loading={loading} style={{ marginTop: 4 }}>Sign in</Button>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
          No account? <Link to="/register" style={{ color: 'var(--accent)' }}>Register</Link>
        </p>
      </form>
    </AuthShell>
  )
}

// ─── Register ─────────────────────────────────────────────
export function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.register(form)
      toast.success('Registration successful! Check your email for a verification code.')
      navigate(`/verify?email=${encodeURIComponent(form.email)}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const f = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  return (
    <AuthShell title="Create account" subtitle="Start managing your medications today">
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Input label="Username" placeholder="johndoe" value={form.username} onChange={f('username')} required />
        <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={f('email')} required />
        <Input label="Password" type="password" placeholder="Min. 8 characters" value={form.password} onChange={f('password')} required />
        <Button type="submit" loading={loading} style={{ marginTop: 4 }}>Create account</Button>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
          Have an account? <Link to="/login" style={{ color: 'var(--accent)' }}>Sign in</Link>
        </p>
      </form>
    </AuthShell>
  )
}

// ─── Verify ───────────────────────────────────────────────
export function VerifyPage() {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const email = new URLSearchParams(window.location.search).get('email') || ''

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await authApi.verify({ email, code })
      const tokens = data.data
      localStorage.setItem('accessToken', tokens.accessToken)
      localStorage.setItem('refreshToken', tokens.refreshToken)
      const { data: me } = await userApi.getMe()
      login(tokens, me.data)
      toast.success('Account verified!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Verify your email" subtitle={`We sent a code to ${email}`}>
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Input label="Verification code" placeholder="Enter the 6-digit code" value={code}
          onChange={(e) => setCode(e.target.value)} required />
        <Button type="submit" loading={loading}>Verify account</Button>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
          Wrong email? <Link to="/register" style={{ color: 'var(--accent)' }}>Go back</Link>
        </p>
      </form>
    </AuthShell>
  )
}

// ─── Forgot Password ──────────────────────────────────────
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.forgotPassword({ email })
      setSent(true)
      toast.success('Reset link sent to your email.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Reset password" subtitle="Enter your email to receive a reset link">
      {sent ? (
        <div style={{ textAlign: 'center', padding: '12px 0' }}>
          <p style={{ color: 'var(--accent)', marginBottom: 16 }}>✓ Check your inbox</p>
          <Link to="/login" style={{ color: 'var(--text-secondary)', fontSize: 14 }}>← Back to login</Link>
        </div>
      ) : (
        <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Email" type="email" placeholder="you@example.com" value={email}
            onChange={(e) => setEmail(e.target.value)} required />
          <Button type="submit" loading={loading}>Send reset link</Button>
          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
            <Link to="/login" style={{ color: 'var(--accent)' }}>← Back to login</Link>
          </p>
        </form>
      )}
    </AuthShell>
  )
}

// ─── Reset Password ───────────────────────────────────────
export function ResetPasswordPage() {
  const [form, setForm] = useState({ token: '', password: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.resetPassword(form)
      toast.success('Password reset successfully!')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Set new password" subtitle="Enter your reset token and new password">
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Input label="Reset token" placeholder="Paste token from email" value={form.token}
          onChange={(e) => setForm({ ...form, token: e.target.value })} required />
        <Input label="New password" type="password" placeholder="••••••••" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <Button type="submit" loading={loading}>Reset password</Button>
      </form>
    </AuthShell>
  )
}
