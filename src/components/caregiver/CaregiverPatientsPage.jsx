import { useState, useEffect } from 'react'
import { caregiverApi } from '../../api'
import { Card, Button, Modal, Spinner, EmptyState, Pagination, SectionHeader, Badge } from '../ui'
import { Heart, History, Search } from 'lucide-react'
import { format, isValid } from 'date-fns'
import toast from 'react-hot-toast'

function safeFormat(value, fmt) {
  if (!value) return '—'
  const d = new Date(value)
  return isValid(d) ? format(d, fmt) : '—'
}

export default function CaregiverPatientsPage() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  // History modal state
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [historyForm, setHistoryForm] = useState({ patientEmail: '' })
  const [history, setHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [showHistoryModal, setShowHistoryModal] = useState(false)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const { data } = await caregiverApi.getPatients({ page: p, size: 10 })
      setPatients(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
      setPage(p)
    } catch {
      toast.error('Failed to load patients')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openHistory = (patient) => {
    setSelectedPatient(patient)
    setHistoryForm({ patientEmail: patient.email })
    setHistory([])
    setShowHistoryModal(true)
  }

  const handleFetchHistory = async (e) => {
    e.preventDefault()
    setLoadingHistory(true)
    try {
      const { data } = await caregiverApi.getPatientHistory(historyForm)
      setHistory(data.data || [])
      if ((data.data || []).length === 0) toast('No records found for this patient.', { icon: 'ℹ️' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load history')
    } finally {
      setLoadingHistory(false)
    }
  }

  const statusColor = (s) => {
    if (s === 'TAKEN') return 'green'
    if (s === 'MISSED') return 'red'
    return 'yellow'
  }

  return (
    <div style={{ maxWidth: 800 }}>
      <SectionHeader title="My Patients" />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={28} /></div>
      ) : patients.length === 0 ? (
        <EmptyState icon={Heart} title="No patients assigned"
          description="Patients that you're caring for will appear here." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {patients.map((patient) => (
            <Card key={patient.id} style={{
              display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', padding: '16px 20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: '50%',
                  background: 'rgba(74,222,128,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: 'var(--accent)',
                }}>
                  {patient.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p style={{ fontWeight: 500, marginBottom: 2 }}>
                    {patient.name}
                  </p>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{patient.email}</p>
                </div>
              </div>
              <Button size="sm" variant="secondary" onClick={() => openHistory(patient)}>
                <History size={14} /> View history
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={load} />

      {/* History Modal */}
      <Modal
        open={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        title={`Intake history — ${selectedPatient?.name}`}
      >
        <form onSubmit={handleFetchHistory} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
          <Button type="submit" loading={loadingHistory}>
            <Search size={14} /> Fetch history
          </Button>
        </form>

        {history.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
              {history.length} record{history.length !== 1 ? 's' : ''} found
            </p>
            {history.map((item) => (
              <div key={item.id} style={{
                padding: '10px 14px', borderRadius: 8,
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 500 }}>
                    {item.medicineName || item.medicine?.name || 'Medicine'}
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {item.scheduledTime
                      ? safeFormat(item.scheduledTime, 'MMM d, yyyy · HH:mm')
                      : '—'}
                    {item.dosage && ` · ${item.dosage}`}
                  </p>
                </div>
                <Badge color={statusColor(item.status)}>{item.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  )
}
