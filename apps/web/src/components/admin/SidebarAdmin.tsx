import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  FiChevronLeft,
  FiCreditCard,
  FiGrid,
  FiLogOut,
  FiPackage,
  FiServer,
  FiSettings,
  FiUsers,
  FiX,
} from 'react-icons/fi'

const menu = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid },
  { to: '/admin/servers', label: 'Server', icon: FiServer },
  { to: '/admin/plans', label: 'Paket', icon: FiPackage },
  { to: '/admin/orders', label: 'Pesanan', icon: FiCreditCard },
  { to: '/admin/users', label: 'Pengguna', icon: FiUsers },
  { to: '/admin/settings', label: 'Pengaturan', icon: FiSettings },
]

const item =
  'relative flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-300'

interface SidebarProps {
  id: string
  collapsed?: boolean
  onNavigate?: () => void
  onLogout?: () => void
}

const Sidebar = ({ id, collapsed = false, onNavigate, onLogout }: SidebarProps) => (
  <div className="flex h-full flex-col gap-6 p-3">
    <Link to="/admin" onClick={onNavigate} className="flex h-11 items-center gap-3 px-2">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
        <FiServer aria-hidden />
      </span>
      {!collapsed && <span className="text-lg font-semibold tracking-tight text-white">CloudRent</span>}
    </Link>

    <nav aria-label="Menu admin" className="flex-1 space-y-1 overflow-y-auto">
      {menu.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/admin'}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          aria-label={label}
          className={({ isActive }) =>
            `${item} ${isActive ? 'text-slate-950' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId={`active-${id}`}
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-amber-400"
                />
              )}
              <Icon aria-hidden className="relative h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span className="relative truncate">{label}</span>}
            </>
          )}
        </NavLink>
      ))}
    </nav>

    <button
      type="button"
      onClick={onLogout}
      aria-label="Keluar"
      className={`${item} w-full text-slate-400 hover:bg-red-500/10 hover:text-red-300`}
    >
      <FiLogOut aria-hidden className="h-[18px] w-[18px] shrink-0" />
      {!collapsed && 'Keluar'}
    </button>
  </div>
)

interface SidebarAdminProps {
  open: boolean
  onClose: () => void
  onLogout?: () => void
}

const SidebarAdmin = ({ open, onClose, onLogout }: SidebarAdminProps) => {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <>
      {/* Sidebar desktop */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 68 : 248 }}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        className="sticky top-0 hidden h-screen shrink-0 border-r border-white/10 bg-white/[0.02] lg:block"
      >
        <Sidebar id="desktop" collapsed={collapsed} onLogout={onLogout} />
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
          className="absolute -right-3 top-14 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-slate-900 text-slate-300 hover:text-white"
        >
          <FiChevronLeft aria-hidden className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </motion.aside>

      {/* Sidebar mobile */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="relative h-full w-64 border-r border-white/10 bg-slate-950"
            >
              <Sidebar id="mobile" onNavigate={onClose} onLogout={onLogout} />
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup menu"
                className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center text-slate-400"
              >
                <FiX aria-hidden />
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

export default SidebarAdmin