import { NavLink, useNavigate } from 'react-router-dom'
import {
  Pill, Calendar, Activity, Bell, User, LogOut,
  Users, ShieldCheck, LayoutDashboard, Heart,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navByRole = {
  PATIENT: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/medicines', icon: Pill, label: 'Medicines' },
    { to: '/schedule', icon: Calendar, label: 'My Schedule' },
    { to: '/intakes', icon: Activity, label: 'Intake Log' },
    { to: '/notifications', icon: Bell, label: 'Notifications' },
    { to: '/profile', icon: User, label: 'Profile' },
  ],
  CAREGIVER: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/patients', icon: Heart, label: 'My Patients' },
    { to: '/notifications', icon: Bell, label: 'Notifications' },
    { to: '/profile', icon: User, label: 'Profile' },
  ],
  ADMIN: [
    { to: '/admin/tasks', icon: ShieldCheck, label: 'Approval Tasks' },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/medicines', icon: Pill, label: 'Medicines' },
  ],
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const role = user?.role || 'PATIENT'
  const links = navByRole[role] || navByRole.PATIENT

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside style={{
      width: 240,
      flexShrink: 0,
      height: '100vh',
      overflowY: 'auto',
      background: 'var(--bg-card)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0,
      padding: '28px 0',
    }}>
      {/* Logo */}
      <div style={{ padding: '0 24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Pill size={18} color="var(--bg)" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, letterSpacing: '-0.5px' }}>
            MediTrack
          </span>
        </div>
      </div>

      {/* User info */}
      <div style={{ padding: '0 16px 24px', borderBottom: '1px solid var(--border)' }}>
        <div style={{
          background: 'var(--bg-elevated)', borderRadius: 10, padding: '12px 14px',
          display: 'flex', flexDirection: 'column', gap: 2,
        }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>
            {user?.name}
          </span>
          <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            {role}
          </span>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
              background: isActive ? 'rgba(74,222,128,0.08)' : 'transparent',
              transition: 'all 0.15s',
              textDecoration: 'none',
            })}
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border)' }}>
        <button
          onClick={handleLogout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 8, fontSize: 14,
            color: 'var(--text-muted)', background: 'transparent', border: 'none',
            cursor: 'pointer', transition: 'color 0.15s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <LogOut size={17} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
