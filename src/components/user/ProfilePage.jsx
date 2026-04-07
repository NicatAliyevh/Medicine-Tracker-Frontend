import { useState } from 'react'
import { userApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { Card, Button, Input, SectionHeader, Badge } from '../ui'
import { User, Lock, Mail, Heart } from 'lucide-react'
import toast from 'react-hot-toast'

function Section({ icon: Icon, title, children }) {
  return (
    <Card style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <Icon size={18} style={{ color: 'var(--accent)' }} />
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>{title}</h3>
      </div>
      {children}
    </Card>
  )
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()

  // Profile form
  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    dateOfBirth: user?.dateOfBirth || '',
  })
  const [savingProfile, setSavingProfile] = useState(false)

  // Password form
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' })
  const [savingPassword, setSavingPassword] = useState(false)

  // Email form
  const [emailForm, setEmailForm] = useState({ email: '', password: '' })
  const [verifyCode, setVerifyCode] = useState('')
  const [emailStep, setEmailStep] = useState('edit') // 'edit' | 'verify'
  const [savingEmail, setSavingEmail] = useState(false)

  // Become caregiver
  const [becomingCaregiver, setBecomingCaregiver] = useState(false)

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      await userApi.updateMe(profile)
      await refreshUser()
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setSavingPassword(true)
    try {
      const { data } = await userApi.updatePassword(passwords)
      // Backend returns UserPasswordUpdateResponseDto { accessToken, refreshToken, userResponseDto }
      const responseData = data.data
      if (responseData?.accessToken) {
        localStorage.setItem('accessToken', responseData.accessToken)
        localStorage.setItem('refreshToken', responseData.refreshToken)
      }
      toast.success('Password updated!')
      setPasswords({ oldPassword: '', newPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password')
    } finally {
      setSavingPassword(false)
    }
  }

  const handleRequestEmailChange = async (e) => {
    e.preventDefault()
    setSavingEmail(true)
    try {
      await userApi.changeEmail(emailForm)
      toast.success('Verification code sent to your new email.')
      setEmailStep('verify')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send verification')
    } finally {
      setSavingEmail(false)
    }
  }

  const handleVerifyEmail = async (e) => {
    e.preventDefault()
    setSavingEmail(true)
    try {
      const { data } = await userApi.verifyEmail({ email: emailForm.email, code: verifyCode })
      // Backend returns UserEmailUpdateResponseDto { accessToken, refreshToken, userResponseDto }
      const responseData = data.data
      if (responseData?.accessToken) {
        localStorage.setItem('accessToken', responseData.accessToken)
        localStorage.setItem('refreshToken', responseData.refreshToken)
      }
      await refreshUser()
      toast.success('Email updated successfully!')
      setEmailStep('edit')
      setEmailForm({ email: '', password: '' })
      setVerifyCode('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed')
    } finally {
      setSavingEmail(false)
    }
  }

  const handleBecomeCaregiver = async () => {
    if (!confirm('Switching to caregiver will change your role. Continue?')) return
    setBecomingCaregiver(true)
    try {
      const { data } = await userApi.becomeCaregiver()
      const tokens = data.data
      localStorage.setItem('accessToken', tokens.accessToken)
      localStorage.setItem('refreshToken', tokens.refreshToken)
      await refreshUser()
      toast.success('You are now a caregiver!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to switch role')
    } finally {
      setBecomingCaregiver(false)
    }
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <SectionHeader title="My Profile" />

      {/* Role badge */}
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 52, height: 52, borderRadius: '50%',
          background: 'rgba(74,222,128,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <User size={24} style={{ color: 'var(--accent)' }} />
        </div>
        <div>
          <p style={{ fontWeight: 600, fontSize: 17 }}>{user?.name}</p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{user?.email}</p>
          <Badge color="green" style={{ marginTop: 4 }}>{user?.role}</Badge>
        </div>
      </div>

      {/* Profile info */}
      <Section icon={User} title="Personal Info">
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Full name" value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
          <Input label="Phone number" type="tel" placeholder="+994 50 000 0000"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
          <Input label="Date of birth" type="date"
            value={profile.dateOfBirth}
            onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })} />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" loading={savingProfile}>Save changes</Button>
          </div>
        </form>
      </Section>

      {/* Change password */}
      <Section icon={Lock} title="Change Password">
        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Current password" type="password" placeholder="••••••••"
            value={passwords.oldPassword}
            onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })} required />
          <Input label="New password" type="password" placeholder="Min. 8 characters"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" loading={savingPassword}>Update password</Button>
          </div>
        </form>
      </Section>

      {/* Change email */}
      <Section icon={Mail} title="Change Email">
        {emailStep === 'edit' ? (
          <form onSubmit={handleRequestEmailChange} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input label="New email" type="email" placeholder="new@example.com"
              value={emailForm.email}
              onChange={(e) => setEmailForm({ ...emailForm, email: e.target.value })} required />
            <Input label="Current password" type="password" placeholder="••••••••"
              value={emailForm.password}
              onChange={(e) => setEmailForm({ ...emailForm, password: e.target.value })} required />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" loading={savingEmail}>Send verification</Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyEmail} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              A code was sent to <strong style={{ color: 'var(--text)' }}>{emailForm.email}</strong>
            </p>
            <Input label="Verification code" placeholder="Enter code"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)} required />
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button type="button" variant="secondary" onClick={() => setEmailStep('edit')}>Back</Button>
              <Button type="submit" loading={savingEmail}>Verify & update</Button>
            </div>
          </form>
        )}
      </Section>

      {/* Become caregiver */}
      {user?.role === 'PATIENT' && (
        <Section icon={Heart} title="Switch Role">
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>
            Become a caregiver to monitor other patients' medication schedules.
          </p>
          <Button variant="secondary" loading={becomingCaregiver} onClick={handleBecomeCaregiver}>
            <Heart size={15} /> Become a caregiver
          </Button>
        </Section>
      )}
    </div>
  )
}
