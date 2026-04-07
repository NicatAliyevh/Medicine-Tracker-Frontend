import { useState, useEffect } from 'react'
import { notificationApi } from '../../api'
import { Card, Button, Spinner, EmptyState, Pagination, SectionHeader, Badge } from '../ui'
import { Bell, Trash2, CheckCheck } from 'lucide-react'
import { format, isValid } from 'date-fns'
import toast from 'react-hot-toast'

function safeFormat(value, fmt) {
  if (!value) return '—'
  const d = new Date(value)
  return isValid(d) ? format(d, fmt) : '—'
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const { data } = await notificationApi.getAll({ page: p, size: 15 })
      setNotifications(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
      setPage(p)
    } catch {
      toast.error('Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    try {
      await notificationApi.delete(id)
      setNotifications((prev) => prev.filter((n) => n.id !== id))
      toast.success('Notification deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  const handleMarkRead = async (id) => {
    try {
      await notificationApi.markRead(id)
      setNotifications((prev) =>
        prev.map((n) => n.id === id ? { ...n, isRead: true } : n)
      )
    } catch {
      toast.error('Failed to mark as read')
    }
  }

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => !n.isRead)
    await Promise.allSettled(unread.map((n) => notificationApi.markRead(n.id)))
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    toast.success('All marked as read')
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return (
    <div style={{ maxWidth: 720 }}>
      <SectionHeader
        title="Notifications"
        action={
          unreadCount > 0 && (
            <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
              <CheckCheck size={14} /> Mark all read
            </Button>
          )
        }
      />

      {unreadCount > 0 && (
        <div style={{
          marginBottom: 16, padding: '10px 16px', borderRadius: 8,
          background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.15)',
          fontSize: 13, color: 'var(--accent)',
        }}>
          {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={28} /></div>
      ) : notifications.length === 0 ? (
        <EmptyState icon={Bell} title="All caught up!" description="No notifications at the moment." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {notifications.map((n) => (
            <Card key={n.id} style={{
              padding: '14px 18px',
              display: 'flex', alignItems: 'flex-start', gap: 14,
              background: n.isRead ? 'var(--bg-card)' : 'var(--bg-elevated)',
              borderColor: n.isRead ? 'var(--border)' : 'var(--border-light)',
            }}>
              {/* Unread dot */}
              <div style={{ paddingTop: 4, flexShrink: 0 }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: n.isRead ? 'transparent' : 'var(--accent)',
                  border: n.isRead ? '1px solid var(--border)' : 'none',
                }} />
              </div>

              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: n.isRead ? 400 : 500, marginBottom: 4 }}>
                  {n.message || n.content || 'No message'}
                </p>
                {n.createdAt && (
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {safeFormat(n.createdAt, 'MMM d, yyyy · HH:mm')}
                  </p>
                )}
                {n.type && <Badge color="gray" style={{ marginTop: 6 }}>{n.type}</Badge>}
              </div>

              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                {!n.isRead && (
                  <button
                    onClick={() => handleMarkRead(n.id)}
                    title="Mark as read"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'var(--text-muted)', padding: 6, borderRadius: 6,
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                  >
                    <CheckCheck size={15} />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(n.id)}
                  title="Delete"
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-muted)', padding: 6, borderRadius: 6,
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={load} />
    </div>
  )
}
