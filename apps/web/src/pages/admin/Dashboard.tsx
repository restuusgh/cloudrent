import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion } from 'framer-motion'
import { FiAlertTriangle, FiDollarSign, FiFileText, FiServer, FiUsers } from 'react-icons/fi'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { glass, shine } from '@/components/ui/Glass'
import type { ServerStatus } from '@/types'

/* ---------- Pembantu ---------- */

const fmt = (n: number, digits = 1) => n.toLocaleString('id-ID', { maximumFractionDigits: digits })

type Tone = 'green' | 'amber' | 'gray' | 'red'

const toneStyle: Record<Tone, string> = {
  green: 'bg-emerald-400/15 text-emerald-300',
  amber: 'bg-amber-400/15 text-amber-300',
  gray: 'bg-slate-400/15 text-slate-300',
  red: 'bg-red-400/15 text-red-300',
}

/* ---------- Data contoh: ganti dengan data dari API ---------- */

// Pendapatan harian dalam juta rupiah (30 hari terakhir)
const revenueDaily = Array.from({ length: 30 }, (_, i) => {
  const date = new Date()
  date.setDate(date.getDate() - (29 - i))
  const value = 1.6 + Math.sin(i / 3) * 0.35 + i * 0.03 + (i % 5 === 0 ? 0.25 : 0)
  return {
    label: date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
    value: Math.round(value * 10) / 10,
  }
})

const serverStatusMeta: Record<ServerStatus, { label: string; tone: Tone; color: string }> = {
  provisioning: { label: 'Menyiapkan', tone: 'amber', color: '#fbbf24' },
  running: { label: 'Berjalan', tone: 'green', color: '#34d399' },
  stopped: { label: 'Mati', tone: 'gray', color: '#64748b' },
  terminated: { label: 'Dihapus', tone: 'red', color: '#f87171' },
}

const serverCounts: Record<ServerStatus, number> = {
  provisioning: 6,
  running: 128,
  stopped: 14,
  terminated: 22,
}

const paymentStatusMeta: Record<string, { label: string; tone: Tone }> = {
  paid: { label: 'Lunas', tone: 'green' },
  pending: { label: 'Menunggu', tone: 'amber' },
  failed: { label: 'Gagal', tone: 'red' },
  expired: { label: 'Kedaluwarsa', tone: 'gray' },
}

const planOrders = [
  { name: 'Starter', total: 42 },
  { name: 'Basic', total: 31 },
  { name: 'Pro', total: 19 },
  { name: 'Business', total: 7 },
]

const recentServers: { id: number; hostname: string; owner: string; plan: string; status: ServerStatus }[] = [
  { id: 1, hostname: 'web-01', owner: 'Dewi Lestari', plan: 'Pro', status: 'running' },
  { id: 2, hostname: 'api-prod', owner: 'Bima Pratama', plan: 'Basic', status: 'provisioning' },
  { id: 3, hostname: 'staging-01', owner: 'Sari Wulandari', plan: 'Starter', status: 'stopped' },
  { id: 4, hostname: 'db-01', owner: 'Andi Saputra', plan: 'Business', status: 'running' },
  { id: 5, hostname: 'old-blog', owner: 'Rina Maharani', plan: 'Starter', status: 'terminated' },
]

const recentPayments = [
  { id: 'INV-1086', user: 'Dewi Lestari', amount: 'Rp450.000', method: 'QRIS', status: 'paid' },
  { id: 'INV-1085', user: 'Bima Pratama', amount: 'Rp150.000', method: 'BCA VA', status: 'pending' },
  { id: 'INV-1084', user: 'Sari Wulandari', amount: 'Rp75.000', method: 'GoPay', status: 'paid' },
  { id: 'INV-1083', user: 'Andi Saputra', amount: 'Rp1.200.000', method: 'BCA VA', status: 'failed' },
  { id: 'INV-1082', user: 'Rina Maharani', amount: 'Rp200.000', method: 'QRIS', status: 'expired' },
]

const attention = [
  { text: '2 server menyiapkan lebih dari 10 menit', to: '/admin/servers' },
  { text: '3 pembayaran gagal atau kedaluwarsa hari ini', to: '/admin/orders' },
  { text: '4 invoice lewat jatuh tempo', to: '/admin/orders' },
]

/* ---------- Turunan dari data ---------- */

const totalRevenue = revenueDaily.reduce((sum, d) => sum + d.value, 0)
const totalServers = Object.values(serverCounts).reduce((sum, n) => sum + n, 0)

const donutData = (Object.keys(serverStatusMeta) as ServerStatus[]).map((key) => ({
  key,
  label: serverStatusMeta[key].label,
  value: serverCounts[key],
  fill: serverStatusMeta[key].color,
}))

const stats: {
  label: string
  value: string
  note: string
  change?: number
  icon: typeof FiServer
}[] = [
  {
    label: 'Pendapatan 30 hari',
    value: `Rp${fmt(totalRevenue)} jt`,
    note: 'dari 30 hari sebelumnya',
    change: 12.5,
    icon: FiDollarSign,
  },
  {
    label: 'Server aktif',
    value: String(serverCounts.running),
    note: `dari ${totalServers} server`,
    change: 4.1,
    icon: FiServer,
  },
  { label: 'Pelanggan', value: '248', note: '18 mendaftar bulan ini', icon: FiUsers },
  { label: 'Belum dibayar', value: 'Rp3,4 jt', note: '7 invoice menunggu', icon: FiFileText },
]

/* ---------- Komponen dasar ---------- */

const axisTick = { fill: 'rgba(255,255,255,0.45)', fontSize: 12 }

const Card = ({ className = '', children }: { className?: string; children: ReactNode }) => (
  <motion.section
    variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
    className={`relative min-w-0 rounded-[2rem] p-5 sm:p-6 ${glass} ${className}`}
  >
    <div aria-hidden className={shine} />
    {children}
  </motion.section>
)

const Pill = ({ tone, label }: { tone: Tone; label: string }) => (
  <span className={`rounded-full px-3 py-1 text-xs ${toneStyle[tone]}`}>{label}</span>
)

interface ChartTooltipProps {
  active?: boolean
  payload?: { name?: string | number; value?: number | string }[]
  label?: string | number
  prefix?: string
  suffix?: string
}

const ChartTooltip = ({ active, payload, label, prefix = '', suffix = '' }: ChartTooltipProps) => {
  if (!active || !payload?.length) return null

  const item = payload[0]
  const title = label ?? item.name
  const value = typeof item.value === 'number' ? fmt(item.value) : item.value

  return (
    <div className="rounded-2xl border border-white/20 bg-slate-900/90 px-3 py-2 text-xs text-white shadow-lg backdrop-blur">
      {title !== undefined && <p className="mb-0.5 text-white/55">{title}</p>}
      <p className="font-medium">
        {prefix}
        {value}
        {suffix}
      </p>
    </div>
  )
}

/* ---------- Bagian dashboard ---------- */

const StatCards = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-3 xl:grid-cols-4">
    {stats.map(({ label, value, note, change, icon: Icon }) => (
      <Card key={label}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-white/60">{label}</p>
          <Icon aria-hidden className="shrink-0 text-cyan-200" />
        </div>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</p>
        <p className="mt-1 text-xs text-white/50">
          {change !== undefined && (
            <span className={change >= 0 ? 'text-emerald-300' : 'text-pink-300'}>
              {change >= 0 ? 'Naik' : 'Turun'} {fmt(Math.abs(change))}%
            </span>
          )}{' '}
          {note}
        </p>
      </Card>
    ))}
  </div>
)

const RevenueChart = () => {
  const [range, setRange] = useState<7 | 30>(30)
  const data = revenueDaily.slice(-range)

  return (
    <Card className="xl:col-span-2">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-white">Pendapatan</h2>
          <p className="text-xs text-white/55">Pembayaran lunas per hari, dalam juta rupiah</p>
        </div>
        <div className="flex rounded-full border border-white/10 bg-white/5 p-1 text-xs">
          {([7, 30] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRange(n)}
              aria-pressed={range === n}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                range === n ? 'bg-white/20 text-white' : 'text-white/55 hover:text-white'
              }`}
            >
              {n} hari
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#67e8f9" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#67e8f9" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={axisTick}
              interval="preserveStartEnd"
              minTickGap={28}
            />
            <YAxis tickLine={false} axisLine={false} tick={axisTick} width={44} />
            <Tooltip
              content={<ChartTooltip prefix="Rp" suffix=" jt" />}
              cursor={{ stroke: 'rgba(255,255,255,0.25)' }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#a5f3fc"
              strokeWidth={2.5}
              fill="url(#revenueFill)"
              activeDot={{ r: 5, fill: '#22d3ee', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

const ServerDonut = () => (
  <Card>
    <h2 className="font-semibold text-white">Status server</h2>

    <div className="relative my-4 h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip content={<ChartTooltip suffix=" server" />} />
          <Pie
            data={donutData}
            dataKey="value"
            nameKey="label"
            innerRadius="68%"
            outerRadius="92%"
            paddingAngle={3}
            cornerRadius={6}
            stroke="none"
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold text-white">{totalServers}</span>
        <span className="text-xs text-white/55">total server</span>
      </div>
    </div>

    <ul className="space-y-2 text-sm">
      {donutData.map((s) => (
        <li key={s.key} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.fill }} />
          <span className="text-white/70">{s.label}</span>
          <span className="ml-auto font-medium text-white">{s.value}</span>
        </li>
      ))}
    </ul>
  </Card>
)

const RecentServers = () => (
  <Card className="xl:col-span-2">
    <div className="mb-4 flex items-center justify-between">
      <h2 className="font-semibold text-white">Server terbaru</h2>
      <Link to="/admin/servers" className="text-xs text-cyan-200 hover:text-white">
        Lihat semua
      </Link>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] text-left text-sm">
        <thead className="text-xs text-white/40">
          <tr>
            {['Hostname', 'Pemilik', 'Paket', 'Status'].map((h) => (
              <th key={h} className="pb-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {recentServers.map((s) => (
            <tr key={s.id} className="transition-colors hover:bg-white/5">
              <td className="py-3 font-mono text-white">{s.hostname}</td>
              <td className="py-3 text-white/70">{s.owner}</td>
              <td className="py-3 text-white/70">{s.plan}</td>
              <td className="py-3">
                <Pill tone={serverStatusMeta[s.status].tone} label={serverStatusMeta[s.status].label} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
)

const PlanBars = () => (
  <Card>
    <h2 className="font-semibold text-white">Server per paket</h2>
    <p className="text-xs text-white/55">Jumlah server yang disewa</p>

    <div className="mt-4 h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={planOrders} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="planFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={axisTick} />
          <YAxis tickLine={false} axisLine={false} tick={axisTick} allowDecimals={false} />
          <Tooltip
            content={<ChartTooltip suffix=" server" />}
            cursor={{ fill: 'rgba(255,255,255,0.06)' }}
          />
          <Bar dataKey="total" fill="url(#planFill)" radius={[8, 8, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </Card>
)

const RecentPayments = () => (
  <Card className="xl:col-span-2">
    <div className="mb-4 flex items-center justify-between">
      <h2 className="font-semibold text-white">Pembayaran terakhir</h2>
      <Link to="/admin/orders" className="text-xs text-cyan-200 hover:text-white">
        Lihat semua
      </Link>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead className="text-xs text-white/40">
          <tr>
            {['Invoice', 'Pelanggan', 'Nominal', 'Metode', 'Status'].map((h) => (
              <th key={h} className="pb-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {recentPayments.map((p) => (
            <tr key={p.id} className="transition-colors hover:bg-white/5">
              <td className="py-3 text-white/55">{p.id}</td>
              <td className="py-3 text-white">{p.user}</td>
              <td className="py-3 text-white/70">{p.amount}</td>
              <td className="py-3 text-white/70">{p.method}</td>
              <td className="py-3">
                <Pill tone={paymentStatusMeta[p.status].tone} label={paymentStatusMeta[p.status].label} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
)

const Attention = () => (
  <Card>
    <div className="flex items-center gap-2">
      <FiAlertTriangle aria-hidden className="text-amber-300" />
      <h2 className="font-semibold text-white">Perlu perhatian</h2>
    </div>

    <ul className="mt-4 space-y-2">
      {attention.map((item) => (
        <li key={item.text}>
          <Link
            to={item.to}
            className="block rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            {item.text}
          </Link>
        </li>
      ))}
    </ul>
  </Card>
)

const Dashboard = () => (
  <MotionConfig reducedMotion="user">
    <motion.div
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.06 }}
      className="grid grid-cols-1 gap-4 xl:grid-cols-3"
    >
      <StatCards />

      <RevenueChart />
      <ServerDonut />

      <RecentServers />
      <PlanBars />

      <RecentPayments />
      <Attention />
    </motion.div>
  </MotionConfig>
)

export default Dashboard