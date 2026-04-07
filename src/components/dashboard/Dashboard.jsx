import { useState, useEffect, Component } from 'react'
import { useAuth } from '../../context/AuthContext'
import { scheduleApi, intakeApi, notificationApi, caregiverApi } from '../../api'
import { Card, Badge, Spinner, EmptyState } from '../ui'
import { Calendar, Activity, Bell, Pill, CheckCircle2, Clock, Heart, Users, AlertTriangle } from 'lucide-react'
import { format, isValid } from 'date-fns'

// Safe wrapper — returns '—' if date is null/undefined/invalid
function safeFormat(value, fmt) {
  if (!value) return '—'
  const d = new Date(value)
  return isValid(d) ? format(d, fmt) : '—'
}

// ─── Error Boundary ───────────────────────────────────────
class ErrorBoundary extends Component {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('Dashboard ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '60px 20px', gap: 16, textAlign: 'center',
        }}>
          <AlertTriangle size={36} style={{ color: 'var(--danger)' }} />
          <p style={{ fontWeight: 600, fontSize: 16 }}>Something went wrong loading the dashboard.</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            {this.state.error?.message || 'An unexpected error occurred.'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{
              padding: '8px 20px', borderRadius: 8, cursor: 'pointer',
              background: 'var(--accent)', color: 'var(--bg)', border: 'none',
              fontWeight: 600, fontSize: 14,
            }}
          >
            Retry
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Stat Card ────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <Card style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: accent ? 'rgba(74,222,128,0.12)' : 'var(--bg-elevated)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Icon size={22} style={{ color: accent ? 'var(--accent)' : 'var(--text-secondary)' }} />
      </div>
      <div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 2 }}>{label}</p>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700 }}>{value}</p>
      </div>
    </Card>
  )
}

// ─── Error Alert ──────────────────────────────────────────
function ErrorAlert({ message }) {
  return (
    <div style={{
      padding: '14px 18px', borderRadius: 10,
      background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.25)',
      color: 'var(--danger)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 10,
      marginBottom: 24,
    }}>
      <AlertTriangle size={16} style={{ flexShrink: 0 }} />
      {message}
    </div>
  )
}

// ─── Patient Dashboard ────────────────────────────────────
function PatientDashboard() {
  const [schedules, setSchedules] = useState([])
  const [intakes, setIntakes] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      scheduleApi.getAll({ size: 5 }),
      intakeApi.getAll({ size: 5 }),
      notificationApi.getAll({ size: 5 }),
    ]).then(([s, i, n]) => {
      setSchedules(Array.isArray(s.data.data?.content) ? s.data.data.content : [])
      setIntakes(Array.isArray(i.data.data?.content) ? i.data.data.content : [])
      setNotifications(Array.isArray(n.data.data?.content) ? n.data.data.content : [])
    }).catch((err) => {
      console.error('PatientDashboard fetch error:', err)
      setError('Failed to load dashboard data. Please refresh the page.')
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>

  if (error) return <ErrorAlert message={error} />

  const pending = intakes.filter(i => i.status === 'PENDING').length
  const confirmed = intakes.filter(i => i.status === 'TAKEN').length
  const unreadNotif = notifications.filter(n => !n.isRead).length

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard icon={Calendar} label="Active schedules" value={schedules.length} accent />
        <StatCard icon={Clock} label="Pending intakes" value={pending} />
        <StatCard icon={CheckCircle2} label="Confirmed today" value={confirmed} accent />
        <StatCard icon={Bell} label="Unread alerts" value={unreadNotif} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Pill size={16} style={{ color: 'var(--accent)' }} /> Recent Schedules
          </h3>
          {schedules.length === 0 ? (
            <EmptyState icon={Pill} title="No schedules yet" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {schedules.map((s) => (
                <div key={s.id} style={{
                  padding: '10px 14px', borderRadius: 8,
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 500 }}>{s.medicine?.name || 'Medicine'}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.dosage}</p>
                  </div>
                  {s.medicationTimes?.length > 0 && (
                    <Badge color="green">{s.medicationTimes[0]}</Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={16} style={{ color: 'var(--accent)' }} /> Recent Intakes
          </h3>
          {intakes.length === 0 ? (
            <EmptyState icon={Activity} title="No intakes recorded" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {intakes.map((i) => (
                <div key={i.id} style={{
                  padding: '10px 14px', borderRadius: 8,
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 500 }}>{i.medicineName || 'Medicine'}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {safeFormat(i.scheduledTime, 'MMM d, HH:mm')}
                    </p>
                  </div>
                  <Badge color={i.status === 'TAKEN' ? 'green' : i.status === 'MISSED' ? 'red' : 'yellow'}>
                    {i.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  )
}

// ─── Caregiver Dashboard ──────────────────────────────────
function CaregiverDashboard() {
  const [patients, setPatients] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      caregiverApi.getPatients({ size: 5 }),
      notificationApi.getAll({ size: 5 }),
    ]).then(([p, n]) => {
      setPatients(Array.isArray(p.data.data?.content) ? p.data.data.content : [])
      setNotifications(Array.isArray(n.data.data?.content) ? n.data.data.content : [])
    }).catch((err) => {
      console.error('CaregiverDashboard fetch error:', err)
      setError('Failed to load dashboard data. Please refresh the page.')
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>

  if (error) return <ErrorAlert message={error} />

  const unreadNotif = notifications.filter(n => !n.isRead).length

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard icon={Users} label="My patients" value={patients.length} accent />
        <StatCard icon={Bell} label="Unread alerts" value={unreadNotif} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Heart size={16} style={{ color: 'var(--accent)' }} /> My Patients
          </h3>
          {patients.length === 0 ? (
            <EmptyState icon={Heart} title="No patients assigned" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {patients.map((p) => (
                <div key={p.id} style={{
                  padding: '10px 14px', borderRadius: 8,
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', gap: 12,
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: '50%',
                    background: 'rgba(74,222,128,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--accent)',
                  }}>
                    {p.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.email}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bell size={16} style={{ color: 'var(--accent)' }} /> Recent Notifications
          </h3>
          {notifications.length === 0 ? (
            <EmptyState icon={Bell} title="No notifications" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {notifications.map((n) => (
                <div key={n.id} style={{
                  padding: '10px 14px', borderRadius: 8,
                  background: n.isRead ? 'var(--bg-elevated)' : 'rgba(74,222,128,0.05)',
                  border: '1px solid var(--border)',
                }}>
                  <p style={{ fontSize: 13, fontWeight: n.isRead ? 400 : 500 }}>{n.content || n.message}</p>
                  {n.createdAt && (
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {safeFormat(n.createdAt, 'MMM d, HH:mm')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  )
}

// ─── Main Dashboard ───────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth()

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, marginBottom: 6 }}>
          Good {getGreeting()}, {user?.name} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {format(new Date(), 'EEEE, MMMM d yyyy')}
        </p>
      </div>

      {user?.role === 'PATIENT' && (
        <ErrorBoundary>
          <PatientDashboard />
        </ErrorBoundary>
      )}
      {user?.role === 'CAREGIVER' && (
        <ErrorBoundary>
          <CaregiverDashboard />
        </ErrorBoundary>
      )}
      {user?.role === 'ADMIN' && (
        <Card style={{ maxWidth: 500 }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            Welcome back! Use the sidebar to manage approval tasks, users and medicines.
          </p>
        </Card>
      )}
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return 'evening'
}
