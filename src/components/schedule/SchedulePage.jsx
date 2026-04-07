import { useState, useEffect } from 'react'
import { scheduleApi, medicineApi } from '../../api'
import { Card, Button, Input, Modal, Spinner, EmptyState, Pagination, SectionHeader } from '../ui'
import { Calendar, Plus, Trash2, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

const emptyForm = {
  medicineId: '',
  dosage: '',
  instructions: '',
  startDate: '',
  endDate: '',
  medicationTimes: [''],   // list of HH:mm strings — backend expects List<LocalTime>
}

export default function SchedulePage() {
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [medicines, setMedicines] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const { data } = await scheduleApi.getAll({ page: p, size: 10 })
      setSchedules(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
      setPage(p)
    } catch {
      toast.error('Failed to load schedules')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    medicineApi.getAll({ size: 100 }).then(({ data }) => {
      setMedicines(Array.isArray(data.data?.content) ? data.data.content : [])
    }).catch((err) => {
      console.error('Failed to load medicines list:', err)
      toast.error('Could not load medicines list')
    })
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    const validTimes = form.medicationTimes.filter(t => t.trim() !== '')
    if (validTimes.length === 0) {
      toast.error('Please add at least one medication time')
      return
    }
    setSubmitting(true)
    try {
      await scheduleApi.create({
        medicineId: form.medicineId,
        dosage: form.dosage,
        instructions: form.instructions,
        startDate: form.startDate,    // yyyy-MM-dd — Spring maps to LocalDate
        endDate: form.endDate,
        medicationTimes: validTimes,  // ["HH:mm", ...] — backend expects List<LocalTime>
      })
      toast.success('Schedule created!')
      setShowModal(false)
      setForm(emptyForm)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create schedule')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this schedule?')) return
    try {
      await scheduleApi.delete(id)
      toast.success('Schedule removed')
      load(page)
    } catch {
      toast.error('Failed to delete')
    }
  }

  const setTime = (i, val) => {
    const times = [...form.medicationTimes]
    times[i] = val
    setForm({ ...form, medicationTimes: times })
  }
  const addTime = () => setForm({ ...form, medicationTimes: [...form.medicationTimes, ''] })
  const removeTime = (i) => setForm({ ...form, medicationTimes: form.medicationTimes.filter((_, idx) => idx !== i) })

  return (
    <div style={{ maxWidth: 800 }}>
      <SectionHeader
        title="My Schedule"
        action={<Button onClick={() => setShowModal(true)}><Plus size={16} /> Add schedule</Button>}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={28} /></div>
      ) : schedules.length === 0 ? (
        <EmptyState icon={Calendar} title="No schedules yet"
          description="Create a medication schedule to track your daily doses." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {schedules.map((s) => (
            <Card key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 10,
                  background: 'rgba(74,222,128,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Calendar size={20} style={{ color: 'var(--accent)' }} />
                </div>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: 2 }}>{s.medicine?.name || 'Medicine'}</p>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {s.dosage}
                    {s.medicationTimes?.length > 0 && ` · ${s.medicationTimes.join(', ')}`}
                  </p>
                  {s.instructions && (
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.instructions}</p>
                  )}
                  {(s.startDate || s.endDate) && (
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {s.startDate} → {s.endDate || 'ongoing'}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleDelete(s.id)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', padding: 6, borderRadius: 6,
                  transition: 'color 0.15s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <Trash2 size={16} />
              </button>
            </Card>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={load} />

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New medication schedule">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Medicine</label>
            <select
              value={form.medicineId}
              onChange={(e) => setForm({ ...form, medicineId: e.target.value })}
              required
              style={{
                appearance: 'none',
                WebkitAppearance: 'none',
                background: 'var(--bg-elevated)',
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2386a98e' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 14px center',
                border: '1px solid var(--border)',
                borderRadius: 6, color: 'var(--text)', padding: '10px 36px 10px 14px', fontSize: 14, outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="">Select a medicine…</option>
              {medicines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>

          <Input label="Dosage" placeholder="e.g. 500mg" value={form.dosage}
            onChange={(e) => setForm({ ...form, dosage: e.target.value })} required />

          <Input label="Instructions (optional)" placeholder="e.g. Take after meals" value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
              Medication times
            </label>
            {form.medicationTimes.map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="time"
                  value={t}
                  onChange={(e) => setTime(i, e.target.value)}
                  required
                  style={{
                    flex: 1, background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                    borderRadius: 6, color: 'var(--text)', padding: '10px 14px', fontSize: 14, outline: 'none',
                  }}
                />
                {form.medicationTimes.length > 1 && (
                  <button type="button" onClick={() => removeTime(i)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: 4 }}>
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addTime}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'none', border: '1px dashed var(--border)', borderRadius: 6,
                color: 'var(--text-muted)', padding: '8px 12px', cursor: 'pointer', fontSize: 13,
              }}>
              <Clock size={13} /> Add another time
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Start date" type="date" value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
            <Input label="End date" type="date" value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</Button>
            <Button type="submit" loading={submitting} style={{ flex: 1 }}>Create schedule</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
