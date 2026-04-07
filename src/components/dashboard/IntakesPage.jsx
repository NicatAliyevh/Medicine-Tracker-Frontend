import { useState, useEffect } from 'react'
import { intakeApi } from '../../api'
import { Card, Button, Spinner, EmptyState, Pagination, SectionHeader, Badge } from '../ui'
import { Activity, CheckCircle2 } from 'lucide-react'
import { format, isValid } from 'date-fns'
import toast from 'react-hot-toast'

function safeFormat(value, fmt) {
  if (!value) return '—'
  const d = new Date(value)
  return isValid(d) ? format(d, fmt) : '—'
}

export default function IntakesPage() {
  const [intakes, setIntakes] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [confirming, setConfirming] = useState(null)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const { data } = await intakeApi.getAll({ page: p, size: 12 })
      setIntakes(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
      setPage(p)
    } catch {
      toast.error('Failed to load intake history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleConfirm = async (id) => {
    setConfirming(id)
    try {
      await intakeApi.confirm(id)
      toast.success('Intake confirmed!')
      load(page)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm intake')
    } finally {
      setConfirming(null)
    }
  }

  const statusColor = (s) => {
    if (s === 'TAKEN') return 'green'
    if (s === 'MISSED') return 'red'
    return 'yellow'
  }

  return (
    <div style={{ maxWidth: 800 }}>
      <SectionHeader title="Intake Log" />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={28} /></div>
      ) : intakes.length === 0 ? (
        <EmptyState icon={Activity} title="No intake records" description="Your medication intake history will appear here." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {intakes.map((intake) => (
            <Card key={intake.id} style={{
              display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', padding: '16px 20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: intake.status === 'TAKEN'
                    ? 'rgba(74,222,128,0.1)'
                    : intake.status === 'MISSED'
                    ? 'rgba(248,113,113,0.1)'
                    : 'rgba(251,191,36,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Activity size={18} style={{
                    color: intake.status === 'TAKEN' ? 'var(--accent)'
                      : intake.status === 'MISSED' ? 'var(--danger)' : 'var(--warning)',
                  }} />
                </div>
                <div>
                  <p style={{ fontWeight: 500, marginBottom: 2, fontSize: 15 }}>
                    {intake.medicineName || intake.medicine?.name || 'Medicine'}
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {intake.scheduledTime
                      ? safeFormat(intake.scheduledTime, 'MMM d, yyyy · HH:mm')
                      : 'No scheduled time'}
                    {intake.dosage && ` · ${intake.dosage}`}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Badge color={statusColor(intake.status)}>{intake.status}</Badge>
                {intake.status === 'PENDING' && (
                  <Button
                    size="sm"
                    loading={confirming === intake.id}
                    onClick={() => handleConfirm(intake.id)}
                  >
                    <CheckCircle2 size={14} /> Confirm
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={load} />
    </div>
  )
}
