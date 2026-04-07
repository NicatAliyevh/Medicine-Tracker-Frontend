import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function AppLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, padding: '40px 48px', overflowX: 'hidden' }}>
        <div className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
