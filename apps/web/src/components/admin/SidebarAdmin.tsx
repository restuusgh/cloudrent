import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion, type Variants } from 'framer-motion'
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
import { glass, shine } from '@/components/ui/glass'

const menu = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/admin/servers', label: 'Server', icon: FiServer },
  { to: '/admin/plans', label: 'Paket', icon: FiPackage },
  { to: '/admin/orders', label: 'Pesanan', icon: FiCreditCard },
  { to: '/admin/users', label: 'Pengguna', icon: FiUsers },
  { to: '/admin/settings', label: 'Pengaturan', icon: FiSettings },
]

const item =
  'relative flex h-11 items-center gap-3 rounded-full px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/30'

/* ---------- Varian animasi ---------- */

// Menu muncul satu per satu saat sidebar dibuka
const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
}

const enterVariants: Variants = {
  hidden: { opacity: 0, x: -32 },
  show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 300, damping: 22 } },
}

// Saat di-hover, menu bergeser halus
const popVariants: Variants = {
  rest: { scale: 1, x: 0 },
  hover: { scale: 1.02, x: 3, transition: { type: 'spring', stiffness: 350, damping: 26 } },
  tap: { scale: 0.98, x: 2 },
}

// Latar kaca yang muncul di belakang menu
const glowVariants: Variants = {
  rest: { opacity: 0, scale: 0.8 },
  hover: { opacity: 1, scale: 1 },
  tap: { opacity: 1, scale: 1 },
}

// Ikon ikut membesar sedikit
const iconVariants: Variants = {
  rest: { scale: 1, rotate: 0 },
  hover: { scale: 1.1, rotate: 0 },
  tap: { scale: 1 },
}

const hoverGlass =
  'pointer-events-none absolute inset-0 rounded-full border border-white/10 bg-white/[0.07] shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)]'

interface SidebarProps {
  id: string
  collapsed?: boolean
  onNavigate?: () => void
  onLogout?: () => void
}

const Sidebar = ({ id, collapsed = false, onNavigate, onLogout }: SidebarProps) => (
  <div className="flex h-full flex-col gap-6 p-3">
    <Link to="/admin/dashboard" onClick={onNavigate} className="flex h-11 items-center gap-3 px-1">
      <motion.span
        whileHover={{ scale: 1.06 }}
        transition={{ type: 'spring', stiffness: 200, damping: 14 }}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${glass}`}
      >
        <FiServer aria-hidden />
      </motion.span>
      {!collapsed && <span className="text-lg font-semibold tracking-tight text-white">CloudRent</span>}
    </Link>

    {/* Tanpa overflow-hidden/auto agar menu yang membesar tidak terpotong */}
    <motion.nav
      aria-label="Menu admin"
      variants={listVariants}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-1.5"
    >
      {menu.map(({ to, label, icon: Icon }) => (
        // Lapisan luar: animasi masuk
        <motion.div key={to} variants={enterVariants}>
          {/* Lapisan dalam: animasi hover, diteruskan ke latar dan ikon */}
          <motion.div
            variants={popVariants}
            initial="rest"
            animate="rest"
            whileHover="hover"
            whileTap="tap"
          >
            <NavLink
              to={to}
              onClick={onNavigate}
              title={collapsed ? label : undefined}
              aria-label={label}
              className={({ isActive }) =>
                `${item} ${isActive ? 'text-white' : 'text-white/55 hover:text-white'}`
              }
            >
              {({ isActive }) => (
                <>
                  <motion.span aria-hidden variants={glowVariants} className={hoverGlass} />
                  {isActive && (
                    <motion.span
                      layoutId={`active-${id}`}
                      transition={{ type: 'spring', stiffness: 350, damping: 24 }}
                      className="absolute inset-0 rounded-full border border-white/30 bg-white/20 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_8px_24px_rgba(34,211,238,0.25)]"
                    />
                  )}
                  <motion.span variants={iconVariants} className="relative flex shrink-0">
                    <Icon aria-hidden className="h-[18px] w-[18px]" />
                  </motion.span>
                  {!collapsed && <span className="relative truncate">{label}</span>}
                </>
              )}
            </NavLink>
          </motion.div>
        </motion.div>
      ))}
    </motion.nav>

    <motion.button
      type="button"
      onClick={onLogout}
      aria-label="Keluar"
      variants={popVariants}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap="tap"
      className={`${item} w-full text-white/55 hover:bg-pink-500/20 hover:text-pink-300`}
    >
      <motion.span variants={iconVariants} className="flex shrink-0">
        <FiLogOut aria-hidden className="h-[18px] w-[18px]" />
      </motion.span>
      {!collapsed && 'Keluar'}
    </motion.button>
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
    // Hormati pengaturan "kurangi gerakan" di perangkat
    <MotionConfig reducedMotion="user">
      {/* Sidebar desktop: panel kaca melayang */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 68 : 248 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className={`sticky top-3 z-20 my-3 ml-3 hidden h-[calc(100vh-1.5rem)] shrink-0 rounded-[2rem] lg:block ${glass}`}
      >
        <div aria-hidden className={shine} />
        <Sidebar id="desktop" collapsed={collapsed} onLogout={onLogout} />
        <motion.button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute -right-3 top-14 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/25 bg-slate-800 text-slate-200 hover:text-white"
        >
          <FiChevronLeft aria-hidden className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </motion.button>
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
              className="absolute inset-0 bg-black/50"
            />
            <motion.aside
              initial={{ x: '-110%' }}
              animate={{ x: 0 }}
              exit={{ x: '-110%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className={`absolute inset-y-3 left-3 w-64 rounded-[2rem] ${glass} !bg-slate-900/70`}
            >
              <Sidebar id="mobile" onNavigate={onClose} onLogout={onLogout} />
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup menu"
                className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-white/60 hover:text-white"
              >
                <FiX aria-hidden />
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}

export default SidebarAdmin