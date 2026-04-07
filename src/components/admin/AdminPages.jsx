import { useState, useEffect } from 'react'
import { adminApi } from '../../api'
import {
  Card, Button, Input, Modal, Spinner, EmptyState,
  Pagination, SectionHeader, Badge,
} from '../ui'
import { ShieldCheck, Users, Pill, Trash2, Check, X } from 'lucide-react'
import { format, isValid } from 'date-fns'
import toast from 'react-hot-toast'

function safeFormat(value, fmt) {
  if (!value) return '—'
  const d = new Date(value)
  return isValid(d) ? format(d, fmt) : '—'
}

// ─── Task Approval ────────────────────────────────────────
export function AdminTasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [acting, setActing] = useState(null)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const { data } = await adminApi.getTasks({ page: p, size: 10 })
      setTasks((data.data?.content || []).map(t => ({ ...t, status: t.status ?? t.requestStatus })))
      setTotalPages(data.data?.totalPages || 0)
      setPage(p)
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleApprove = async (id) => {
    setActing(id + '_approve')
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status: 'APPROVED' } : t))
    try {
      await adminApi.approveTask(id)
      toast.success('Task approved!')
      await load(page)
    } catch (err) {
      setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status: 'PENDING' } : t))
      toast.error(err.response?.data?.message || 'Failed to approve')
    } finally {
      setActing(null)
    }
  }

  const handleReject = async () => {
    if (!rejectModal) return
    const id = rejectModal
    setActing(id + '_reject')
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status: 'REJECTED' } : t))
    try {
      await adminApi.rejectTask(id, { rejectionReason: rejectReason })
      toast.success('Task rejected')
      setRejectModal(null)
      setRejectReason('')
      await load(page)
    } catch (err) {
      setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status: 'PENDING' } : t))
      toast.error(err.response?.data?.message || 'Failed to reject')
    } finally {
      setActing(null)
    }
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <SectionHeader title="Medicine Approval Tasks" />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={28} /></div>
      ) : tasks.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="No pending tasks" description="All medicine requests have been reviewed." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {tasks.map((task) => (
            <Card key={task.id} style={{ padding: '18px 22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <p style={{ fontWeight: 600, fontSize: 15 }}>{task.medicineName || task.name}</p>
                    <Badge color={
                      task.status === 'PENDING' ? 'yellow' :
                      task.status === 'APPROVED' ? 'green' : 'red'
                    }>
                      {task.status || 'PENDING'}
                    </Badge>
                  </div>
                  {task.description && (
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>{task.description}</p>
                  )}
                  {task.manufacturer && (
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Manufacturer: {task.manufacturer}</p>
                  )}
                  {task.requestedBy && (
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Requested by: {task.requestedBy}
                      {task.createdAt && ` · ${safeFormat(task.createdAt, 'MMM d, yyyy')}`}
                    </p>
                  )}
                </div>

                {(!task.status || task.status === 'PENDING') && (
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <Button
                      size="sm"
                      loading={acting === task.id + '_approve'}
                      onClick={() => handleApprove(task.id)}
                    >
                      <Check size={14} /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setRejectModal(task.id)}
                    >
                      <X size={14} /> Reject
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={load} />

      <Modal open={!!rejectModal} onClose={() => setRejectModal(null)} title="Reject task">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Reason for rejection</label>
            <textarea
              placeholder="Explain why this request is being rejected..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
              style={{
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                borderRadius: 6, color: 'var(--text)', padding: '10px 14px', fontSize: 14,
                outline: 'none', resize: 'vertical', fontFamily: 'var(--font-body)',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="secondary" onClick={() => setRejectModal(null)} style={{ flex: 1 }}>Cancel</Button>
            <Button variant="danger" loading={!!acting} onClick={handleReject} style={{ flex: 1 }}>
              Confirm rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

// ─── User Management ──────────────────────────────────────
export function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [tab, setTab] = useState('all') // 'all' | 'patients' | 'caregivers'

  const load = async (p = 0, t = tab) => {
    setLoading(true)
    try {
      const fetcher = t === 'patients' ? adminApi.getPatients
        : t === 'caregivers' ? adminApi.getCaregivers
        : adminApi.getUsers
      const { data } = await fetcher({ page: p, size: 12 })
      setUsers(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
      setPage(p)
    } catch {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0, tab) }, [tab])

  const tabs = [
    { key: 'all', label: 'All users' },
    { key: 'patients', label: 'Patients' },
    { key: 'caregivers', label: 'Caregivers' },
  ]

  return (
    <div style={{ maxWidth: 900 }}>
      <SectionHeader title="User Management" />

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              padding: '8px 18px', border: 'none', cursor: 'pointer',
              background: 'transparent', fontFamily: 'var(--font-body)', fontSize: 14,
              color: tab === key ? 'var(--accent)' : 'var(--text-muted)',
              borderBottom: tab === key ? '2px solid var(--accent)' : '2px solid transparent',
              fontWeight: tab === key ? 600 : 400,
              transition: 'all 0.15s', marginBottom: -1,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={28} /></div>
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {users.map((u) => (
            <Card key={u.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 42, height: 42, borderRadius: '50%',
                  background: 'rgba(74,222,128,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent)', fontSize: 15,
                }}>
                  {u.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 500, fontSize: 14, marginBottom: 2 }}>{u.name}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {u.email}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Badge color={( u.role ?? u.userRole) === 'ADMIN' ? 'gray' : (u.role ?? u.userRole) === 'CAREGIVER' ? 'yellow' : 'green'}>
                  {u.role ?? u.userRole}
                </Badge>
                {u.createdAt && (
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {safeFormat(u.createdAt, 'MMM yyyy')}
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={(p) => load(p, tab)} />
    </div>
  )
}

// ─── Medicine Management ──────────────────────────────────
export function AdminMedicinesPage() {
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [deleting, setDeleting] = useState(null)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const { data } = await adminApi.getMedicines({ page: p, size: 12 })
      setMedicines(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
      setPage(p)
    } catch {
      toast.error('Failed to load medicines')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this medicine permanently?')) return
    setDeleting(id)
    try {
      await adminApi.deleteMedicine(id)
      toast.success('Medicine deleted')
      load(page)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <SectionHeader title="Medicine Management" />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={28} /></div>
      ) : medicines.length === 0 ? (
        <EmptyState icon={Pill} title="No medicines" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {medicines.map((m) => (
            <Card key={m.id} style={{
              display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', padding: '14px 20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: 'rgba(74,222,128,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Pill size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div>
                  <p style={{ fontWeight: 500, marginBottom: 2 }}>{m.name}</p>
                  {m.manufacturer && (
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.manufacturer}</p>
                  )}
                </div>
              </div>
              <Button
                size="sm"
                variant="danger"
                loading={deleting === m.id}
                onClick={() => handleDelete(m.id)}
              >
                <Trash2 size={14} /> Delete
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={load} />
    </div>
  )
}
