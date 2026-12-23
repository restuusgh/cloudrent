import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FiBell, FiChevronDown, FiLogOut, FiMenu, FiSettings } from 'react-icons/fi'
import { glass, glassButton, shine } from '@/components/ui/glass'
import { useAuth } from '@/hooks/useAuth'

const titles: Record<string, string> = {
  '/customer': 'Dashboard',
  '/customer/dashboard': 'Dashboard',
  '/customer/servers': 'Server saya',
  '/customer/plans': 'Sewa server',
  '/customer/orders': 'Tagihan',
  '/customer/settings': 'Pengaturan',
}

const iconButton = `flex h-9 w-9 items-center justify-center rounded-full text-sm text-white ${glassButton}`

const menuItem =
  'flex h-10 w-full items-center gap-3 rounded-full px-4 text-sm text-white/70 transition hover:bg-white/10 hover:text-white'

interface HeaderCustomerProps {
  name?: string
  onMenuClick: () => void
  onLogout?: () => void
}

const HeaderCustomer = ({ name = 'Pelanggan', onMenuClick, onLogout }: HeaderCustomerProps) => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [panel, setPanel] = useState<'notif' | 'profile' | null>(null)

  // Nama akun yang sedang login; prop `name` hanya cadangan
  const displayName = user?.name ?? name

  const handleLogout =
    onLogout ??
    (() => {
      logout()
      navigate('/login', { replace: true })
    })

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
    <header className="sticky top-0 z-30 px-3 pt-2 lg:px-6">
      {/* Lapisan untuk menutup panel saat klik di luar */}
      {panel && <div aria-hidden className="fixed inset-0" onClick={() => setPanel(null)} />}

      <div className="relative flex h-12 items-center gap-3 px-2.5 lg:px-4">
        {/* Kaca dipisah jadi lapisan sendiri agar dropdown tetap bisa blur */}
        <div aria-hidden className={`absolute inset-0 rounded-full ${glass}`} />
        <div aria-hidden className={shine} />

        <button type="button" onClick={onMenuClick} aria-label="Buka menu" className={`relative ${iconButton} lg:hidden`}>
          <FiMenu aria-hidden />
        </button>

        <h1 className="relative truncate pl-2 text-base font-semibold tracking-tight text-white">
          {titles[pathname] ?? 'CloudRent'}
        </h1>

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
            className={`flex h-9 items-center gap-2 rounded-full pl-1 pr-2.5 ${glassButton}`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-sky-300 to-violet-600 text-xs font-semibold text-white">
              {displayName.charAt(0).toUpperCase()}
            </span>
            <span className="hidden max-w-28 truncate text-sm text-white sm:block">{displayName}</span>
            <FiChevronDown aria-hidden className="text-white/60" />
          </button>

          <AnimatePresence>
            {panel && (
              <motion.div
                key={panel}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
                className={`absolute right-0 top-12 w-60 rounded-[1.5rem] p-2 ${glass} !bg-slate-900/70`}
              >
                {panel === 'notif' ? (
                  <p className="px-3 py-5 text-center text-sm text-white/55">Belum ada notifikasi</p>
                ) : (
                  <>
                    <Link to="/customer/settings" className={menuItem}>
                      <FiSettings aria-hidden /> Pengaturan
                    </Link>
                    <button type="button" onClick={handleLogout} className={menuItem}>
                      <FiLogOut aria-hidden /> Keluar
                    </button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}

export default HeaderCustomer