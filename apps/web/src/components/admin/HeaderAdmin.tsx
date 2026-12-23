import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FiBell, FiChevronDown, FiLogOut, FiMenu, FiSettings } from 'react-icons/fi'

const titles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/servers': 'Server',
  '/admin/plans': 'Paket',
  '/admin/orders': 'Pesanan',
  '/admin/users': 'Pengguna',
  '/admin/settings': 'Pengaturan',
}

const iconButton =
  'flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300'

const menuItem =
  'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-slate-300 hover:bg-white/5 hover:text-white'

interface HeaderAdminProps {
  name?: string
  onMenuClick: () => void
  onLogout?: () => void
}

const HeaderAdmin = ({ name = 'Admin', onMenuClick, onLogout }: HeaderAdminProps) => {
  const { pathname } = useLocation()
  const [panel, setPanel] = useState<'notif' | 'profile' | null>(null)

  // Tutup panel saat pindah halaman
  useEffect(() => setPanel(null), [pathname])

  // Tutup panel dengan tombol Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanel(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const toggle = (next: 'notif' | 'profile') => setPanel((prev) => (prev === next ? null : next))

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/10 bg-slate-950/80 px-4 backdrop-blur-xl lg:px-8">
      <button type="button" onClick={onMenuClick} aria-label="Buka menu" className={`${iconButton} lg:hidden`}>
        <FiMenu aria-hidden />
      </button>

      <h1 className="truncate text-lg font-semibold text-white">{titles[pathname] ?? 'Admin'}</h1>

      {/* Lapisan untuk menutup panel saat klik di luar */}
      {panel && <div aria-hidden className="fixed inset-0 h-screen" onClick={() => setPanel(null)} />}

      <div className="relative ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => toggle('notif')}
          aria-label="Notifikasi"
          aria-expanded={panel === 'notif'}
          className={iconButton}
        >
          <FiBell aria-hidden />
        </button>

        <button
          type="button"
          onClick={() => toggle('profile')}
          aria-label="Menu profil"
          aria-expanded={panel === 'profile'}
          className="flex h-11 items-center gap-2 rounded-full border border-white/10 pl-1.5 pr-3 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-sm font-semibold text-slate-950">
            {name.charAt(0).toUpperCase()}
          </span>
          <span className="hidden max-w-32 truncate text-sm text-white sm:block">{name}</span>
          <FiChevronDown aria-hidden className="text-slate-400" />
        </button>

        <AnimatePresence>
          {panel && (
            <motion.div
              key={panel}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-14 w-64 rounded-2xl border border-white/10 bg-slate-900 p-2 shadow-2xl shadow-black/50"
            >
              {panel === 'notif' ? (
                <p className="px-3 py-6 text-center text-sm text-slate-400">Belum ada notifikasi</p>
              ) : (
                <>
                  <Link to="/admin/settings" className={menuItem}>
                    <FiSettings aria-hidden /> Pengaturan
                  </Link>
                  <button type="button" onClick={onLogout} className={menuItem}>
                    <FiLogOut aria-hidden /> Keluar
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

export default HeaderAdmin