import { useState, useEffect } from 'react'
import { medicineApi } from '../../api'
import { Card, Button, Input, Modal, Spinner, EmptyState, Pagination, SectionHeader, Badge } from '../ui'
import { Pill, Plus, Search } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', manufacturer: '' })
  const [submitting, setSubmitting] = useState(false)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const { data } = await medicineApi.getAll({ page: p, size: 12 })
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

  const handleAdd = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await medicineApi.add(form)
      toast.success('Medicine addition request submitted for admin approval!')
      setShowModal(false)
      setForm({ name: '', description: '', manufacturer: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request')
    } finally {
      setSubmitting(false)
    }
  }

  const filtered = medicines.filter(m =>
    m.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ maxWidth: 1000 }}>
      <SectionHeader
        title="Medicines"
        action={
          <Button onClick={() => setShowModal(true)}>
            <Plus size={16} /> Request addition
          </Button>
        }
      />

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 24, maxWidth: 340 }}>
        <Search size={15} style={{
          position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
          color: 'var(--text-muted)',
        }} />
        <input
          placeholder="Search medicines..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '10px 14px 10px 36px',
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            borderRadius: 8, color: 'var(--text)', fontSize: 14, outline: 'none',
          }}
        />
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={28} /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Pill} title="No medicines found" description="Try a different search or request a new medicine." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {filtered.map((m) => (
            <Card key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10,
                background: 'rgba(74,222,128,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Pill size={20} style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <h3 style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{m.name}</h3>
                {m.manufacturer && (
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.manufacturer}</p>
                )}
                {m.description && (
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
                    {m.description.length > 80 ? m.description.slice(0, 80) + '…' : m.description}
                  </p>
                )}
              </div>
              <div style={{ marginTop: 'auto' }}>
                <Badge color="green">Available</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={load} />

      {/* Add Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Request medicine addition">
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
          Your request will be reviewed by an admin before the medicine is added to the system.
        </p>
        <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Medicine name" placeholder="e.g. Paracetamol 500mg" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Manufacturer" placeholder="e.g. Bayer AG" value={form.manufacturer}
            onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Description</label>
            <textarea
              placeholder="Brief description..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              style={{
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                borderRadius: 6, color: 'var(--text)', padding: '10px 14px', fontSize: 14,
                outline: 'none', resize: 'vertical', fontFamily: 'var(--font-body)',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</Button>
            <Button type="submit" loading={submitting} style={{ flex: 1 }}>Submit request</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
