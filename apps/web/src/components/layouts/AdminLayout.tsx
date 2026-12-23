import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import HeaderAdmin from '@/components/admin/HeaderAdmin'
import SidebarAdmin from '@/components/admin/SidebarAdmin'

const AdminLayout = ({ onLogout }: { onLogout?: () => void }) => {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200">
      <SidebarAdmin open={menuOpen} onClose={() => setMenuOpen(false)} onLogout={onLogout} />

      <div className="min-w-0 flex-1">
        <HeaderAdmin onMenuClick={() => setMenuOpen(true)} onLogout={onLogout} />
        <main className="p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout