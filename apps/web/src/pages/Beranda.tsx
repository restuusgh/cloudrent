import { useState, type CSSProperties, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import PlanCard from "../components/plans/PlanCard";
import { useAuth } from "../hooks/useAuth";
import { usePlans } from "../hooks/usePlans";
import { formatRupiah } from "../lib/format";
import type { Plan } from "../types";

/*
 * Animasi memakai paket "motion" (nama baru Framer Motion):
 *   pnpm add motion
 * Kalau project kamu memakai paket lama "framer-motion", ganti impor di atas
 * menjadi: import { motion, MotionConfig } from "framer-motion";
 *
 * Font tampilan: Bricolage Grotesque. Tambahkan di index.html:
 * <link rel="preconnect" href="https://fonts.googleapis.com">
 * <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
 * <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap" rel="stylesheet">
 * Tanpa itu, tampilan memakai font sistem sebagai cadangan.
 */
const display = {
  fontFamily:
    '"Bricolage Grotesque", ui-sans-serif, system-ui, -apple-system, sans-serif',
} as const;

const btnBase =
  "inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold transition-[background-color,transform] duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";
const btnPrimary = `${btnBase} bg-amber-400 text-slate-950 hover:bg-amber-300`;
const btnGhost = `${btnBase} border border-white/15 bg-white/[0.04] text-slate-100 backdrop-blur hover:bg-white/10`;
const btnDark = `${btnBase} bg-slate-950 text-amber-300 hover:bg-slate-900 focus-visible:outline-slate-950`;

/* Permukaan kaca: dipakai di konsol, kartu bento, dan estimator saja. */
const glass =
  "border border-white/10 bg-white/[0.04] shadow-[inset_0_1px_0_rgb(255_255_255/0.07)] backdrop-blur-xl";

/* Kartu yang naik sedikit saat disorot (gerakannya di prop `lift`) */
const liftCard =
  "transition-colors duration-300 hover:border-amber-400/40";

const specs = [
  { value: "99,9%", label: "uptime" },
  { value: "24/7", label: "dukungan" },
  { value: "Per jam", label: "dasar tagihan" },
  { value: "Tanpa", label: "kontrak dan biaya setup" },
];

const steps = [
  {
    title: "Pilih paket",
    desc: "Bandingkan vCPU, RAM, dan SSD sesuai kebutuhan project.",
  },
  {
    title: "Masuk atau daftar",
    desc: "Login baru diminta saat kamu siap menyewa.",
  },
  {
    title: "Beri nama, lalu jalankan",
    desc: "Server aktif dan statusnya muncul di dashboard.",
  },
];

const mockServers = [
  { name: "web-01", spec: "2 vCPU, 4 GB", status: "Berjalan", cpu: 38, dot: "bg-emerald-400", live: false },
  { name: "db-01", spec: "4 vCPU, 8 GB", status: "Berjalan", cpu: 64, dot: "bg-emerald-400", live: false },
  { name: "worker-01", spec: "2 vCPU, 4 GB", status: "Menyiapkan", cpu: 8, dot: "bg-amber-400", live: true },
  { name: "staging-01", spec: "1 vCPU, 2 GB", status: "Mati", cpu: 0, dot: "bg-slate-600", live: false },
];

const provisioning = ["Sewa diterima", "Server dialokasikan", "Server aktif"];

const onHeights = [55, 70, 62, 85, 78, 66, 90, 72];
const hourlyBars = Array.from({ length: 24 }, (_, hour) =>
  hour >= 8 && hour < 16 ? onHeights[hour - 8] : 8,
);

const fleet = [
  "bg-emerald-400", "bg-emerald-400", "bg-emerald-400", "bg-amber-400",
  "bg-emerald-400", "bg-emerald-400", "bg-slate-600", "bg-emerald-400",
  "bg-emerald-400", "bg-slate-600", "bg-emerald-400", "bg-emerald-400",
];

const presets = [
  { label: "1 jam", hours: 1 },
  { label: "1 hari", hours: 24 },
  { label: "1 minggu", hours: 168 },
  { label: "1 bulan", hours: 720 },
];

const numberId = new Intl.NumberFormat("id-ID");

const cardTitle = "text-lg font-semibold tracking-tight text-white";
const cardDesc = "mt-2 text-sm leading-relaxed text-slate-400";

/* ---------- Animasi ---------- */

const ease = [0.2, 0.7, 0.2, 1] as const;
const viewport = { once: true, amount: 0.15, margin: "0px 0px -6% 0px" };

type RevealTag = "div" | "article" | "li" | "section" | "h1" | "h2" | "p";

/** Naik sambil muncul saat masuk layar. `delay` dalam milidetik. */
function Reveal({
  as = "div",
  delay = 0,
  lift = false,
  className = "",
  style,
  children,
}: {
  as?: RevealTag;
  delay?: number;
  lift?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag
      initial={{ opacity: 0, y: 20 }}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, delay: delay / 1000, ease },
      }}
      whileHover={lift ? { y: -4, transition: { duration: 0.3, ease } } : undefined}
      viewport={viewport}
      className={className}
      style={style}
    >
      {children}
    </Tag>
  );
}

/** Batang yang tumbuh: sumbu "y" dari bawah, sumbu "x" dari kiri. */
function Grow({
  axis = "y",
  delay = 0,
  className = "",
  style,
}: {
  axis?: "x" | "y";
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const isY = axis === "y";
  return (
    <motion.span
      aria-hidden
      initial={isY ? { scaleY: 0 } : { scaleX: 0 }}
      whileInView={isY ? { scaleY: 1 } : { scaleX: 1 }}
      viewport={viewport}
      transition={{ duration: 0.7, delay, ease }}
      className={`block ${className}`}
      style={{ ...style, ...(isY ? { originY: 1 } : { originX: 0 }) }}
    />
  );
}

/** Cahaya latar yang bergeser pelan. */
function Glow({ className }: { className: string }) {
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none ${className}`}
      animate={{ x: [0, -36], y: [0, 28] }}
      transition={{
        duration: 14,
        ease: "easeInOut",
        repeat: Infinity,
        repeatType: "reverse",
      }}
    />
  );
}

/** Baris terminal yang muncul setelah jeda (detik). */
function TermLine({
  delay,
  className = "",
  children,
}: {
  delay: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.p>
  );
}

/** Perkiraan biaya: satu-satunya bagian interaktif di halaman ini. */
function CostEstimator({ pricePerHour }: { pricePerHour: number | null }) {
  const [hours, setHours] = useState(24);

  return (
    <div className="relative isolate overflow-hidden rounded-3xl">
      <Glow className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-amber-400/20 blur-3xl" />
      <div
        className={`grid gap-8 rounded-3xl p-5 sm:gap-10 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:p-14 ${glass}`}
      >
        <div>
          <h2
            style={display}
            className="max-w-sm text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl"
          >
            Hitung dulu, baru sewa
          </h2>
          <p className="mt-4 max-w-sm leading-relaxed text-slate-400">
            Geser untuk melihat biaya dengan paket termurah. Tagihan berhenti
            saat server kamu matikan.
          </p>
        </div>

        <div>
          {/* Tinggi tetap supaya halaman tidak bergeser saat harga dimuat */}
          <div className="min-h-[7.5rem]" aria-live="polite">
            {pricePerHour === null ? (
              <div className="h-24 animate-pulse rounded-xl bg-white/5" />
            ) : (
              <>
                <p className="text-sm text-slate-400">
                  Server menyala {numberId.format(hours)} jam
                  {hours >= 24 &&
                    ` (${numberId.format(Math.round((hours / 24) * 10) / 10)} hari)`}
                </p>
                <p
                  style={display}
                  className="mt-2 break-words text-4xl font-semibold tabular-nums tracking-tight text-amber-400 sm:text-6xl"
                >
                  {formatRupiah(Math.round(pricePerHour * hours))}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {formatRupiah(pricePerHour)} per jam
                </p>
              </>
            )}
          </div>

          <label className="mt-8 block">
            <span className="sr-only">Lama server menyala, dalam jam</span>
            <input
              type="range"
              min={1}
              max={720}
              step={1}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="h-11 w-full cursor-pointer accent-amber-400"
            />
          </label>

          <div className="mt-2 flex flex-wrap gap-2">
            {presets.map((p) => (
              <motion.button
                key={p.hours}
                type="button"
                aria-pressed={hours === p.hours}
                onClick={() => setHours(p.hours)}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="min-h-11 rounded-xl border border-white/10 px-4 text-sm text-slate-300 transition-colors duration-200 hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 aria-pressed:border-amber-400 aria-pressed:bg-amber-400 aria-pressed:text-slate-950"
              >
                {p.label}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const Beranda = () => {
  const { isAuthenticated } = useAuth();
  const { data: plans, isLoading } = usePlans();
  const navigate = useNavigate();

  const cheapest = plans?.length
    ? Math.min(...plans.map((p) => p.pricePerHour))
    : null;

  function handleRent(plan: Plan) {
    navigate(`/order/${plan.id}`);
  }

  return (
    /* reducedMotion="user": gerakan dimatikan bila pengguna memintanya di sistem */
    <MotionConfig reducedMotion="user">
      {/* Hero */}
      <div className="relative isolate overflow-x-clip">
        {/* Cahaya di belakang konsol, supaya efek kaca terlihat */}
        <Glow className="absolute right-0 top-10 -z-10 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl lg:right-10" />

        <section className="grid items-start gap-10 pb-16 pt-4 sm:gap-16 sm:pb-20 sm:pt-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-28 lg:pt-2">
          <div className="lg:pt-2">
            <Reveal
              as="h1"
              style={display}
              className="max-w-2xl text-balance text-4xl font-semibold leading-[1.03] tracking-[-0.035em] text-white sm:text-6xl lg:text-[5.25rem]"
            >
              Sewa server per jam, matikan kapan saja.
            </Reveal>

            <Reveal
              as="p"
              delay={140}
              className="mt-5 max-w-md text-base leading-relaxed text-slate-400 sm:mt-7 sm:text-lg"
            >
              Pilih paket, beri nama server, dan aplikasimu langsung berjalan di
              Docker. Tanpa kontrak, tanpa biaya setup.
            </Reveal>

            <Reveal delay={280} className="mt-8 flex flex-col items-stretch gap-3 min-[380px]:flex-row min-[380px]:flex-wrap min-[380px]:items-center sm:mt-10">
              <Link to="/plans" className={btnPrimary}>
                Lihat paket
              </Link>
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className={btnGhost}
              >
                {isAuthenticated ? "Buka dashboard" : "Buat akun"}
              </Link>
            </Reveal>

            <Reveal as="p" delay={400} className="mt-6 min-h-5 text-sm text-slate-500">
              {cheapest !== null && (
                <>
                  Mulai dari{" "}
                  <span className="font-medium text-slate-200">
                    {formatRupiah(cheapest)}
                  </span>{" "}
                  per jam.
                </>
              )}
            </Reveal>
          </div>

          {/* Konsol server */}
          <Reveal delay={200} className="relative">
            <div
              className={`overflow-hidden rounded-3xl shadow-2xl shadow-black/50 ${glass}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-4 sm:px-5">
                <p className="text-sm font-medium text-slate-100">Server saya</p>
                <p className="text-xs text-slate-400">2 berjalan dari 4</p>
              </div>

              <ul className="divide-y divide-white/[0.07]">
                {mockServers.map((s, i) => (
                  <Reveal
                    as="li"
                    key={s.name}
                    delay={500 + i * 120}
                    className="flex items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden
                        className="relative flex h-2 w-2 shrink-0"
                      >
                        {s.live && (
                          <motion.span
                            className={`absolute inline-flex h-full w-full rounded-full ${s.dot}`}
                            animate={{ scale: [1, 2.6], opacity: [0.7, 0] }}
                            transition={{
                              duration: 1.4,
                              ease: "easeOut",
                              repeat: Infinity,
                            }}
                          />
                        )}
                        <span
                          className={`relative inline-flex h-2 w-2 rounded-full ${s.dot}`}
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-sm text-white">
                          {s.name}
                        </p>
                        <p className="text-xs text-slate-500">{s.spec}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-5">
                      <div className="hidden w-24 sm:block">
                        <div className="h-1 overflow-hidden rounded-full bg-white/10">
                          <Grow
                            axis="x"
                            delay={0.75 + i * 0.12}
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${s.cpu}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-right text-[11px] tabular-nums text-slate-500">
                          CPU {s.cpu}%
                        </p>
                      </div>
                      <span className="w-20 shrink-0 text-right text-xs text-slate-400">
                        {s.status}
                      </span>
                    </div>
                  </Reveal>
                ))}
              </ul>

              <div className="space-y-1 overflow-hidden border-t border-white/10 bg-slate-950/70 px-4 py-4 font-mono text-[11px] leading-relaxed text-slate-400 sm:px-5 sm:text-[13px]">
                <TermLine delay={1.1}>
                  <span className="text-amber-400">$</span> cloudrent deploy ./my-app
                </TermLine>
                <TermLine delay={1.7}>Membangun image Docker...</TermLine>
                <TermLine delay={2.4} className="text-emerald-400">
                  Container berjalan di web-01
                </TermLine>
              </div>
            </div>

            <Reveal
              delay={2700}
              className={`absolute -bottom-6 -left-3 hidden items-center gap-3 rounded-2xl px-4 py-3 shadow-xl shadow-black/40 sm:flex lg:-left-10 ${glass} bg-slate-900/60`}
            >
              <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <div>
                <p className="text-sm font-medium text-white">web-01 aktif</p>
                <p className="text-xs text-slate-400">Siap dipakai</p>
              </div>
            </Reveal>
          </Reveal>
        </section>
      </div>

      {/* Fitur: bento grid */}
      <section className="relative isolate pb-16 lg:pb-28">
        <Glow className="absolute left-1/3 top-40 -z-10 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
        <Reveal
          as="h2"
          style={display}
          className="max-w-xl text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl"
        >
          Semua yang dibutuhkan untuk menjalankan aplikasi di cloud
        </Reveal>

        <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(13rem,auto)]">
          {/* Aktif cepat */}
          <Reveal
            as="article"
            lift
            className={`flex flex-col justify-between rounded-3xl p-5 sm:col-span-2 sm:p-7 lg:row-span-2 lg:p-9 ${glass} ${liftCard}`}
          >
            <div>
              <h3 className={cardTitle}>Aktif dalam hitungan detik</h3>
              <p className={`${cardDesc} max-w-sm`}>
                Pilih paket lalu klik sewa. Server langsung disiapkan tanpa
                proses manual.
              </p>
            </div>

            <div className="mt-10">
              <p
                style={display}
                className="text-6xl font-semibold tracking-tighter text-white sm:text-8xl"
              >
                &lt; 60
                <span className="ml-2 text-2xl font-medium tracking-normal text-slate-400">
                  detik
                </span>
              </p>

              <ol className="mt-8 space-y-4 border-l border-white/15 pl-6">
                {provisioning.map((label, i) => (
                  <motion.li
                    key={label}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={viewport}
                    transition={{ duration: 0.5, delay: 0.35 + i * 0.18, ease: "easeOut" }}
                    className="relative text-sm text-slate-300"
                  >
                    <span
                      aria-hidden
                      className={`absolute -left-[1.85rem] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-slate-950 ${
                        i === provisioning.length - 1
                          ? "bg-emerald-400"
                          : "bg-slate-500"
                      }`}
                    />
                    {label}
                  </motion.li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* Tagihan per jam */}
          <Reveal
            as="article"
            lift
            delay={90}
            className={`rounded-3xl p-5 sm:col-span-2 sm:p-7 ${glass} ${liftCard}`}
          >
            <h3 className={cardTitle}>Bayar sesuai jam pakai</h3>
            <p className={`${cardDesc} max-w-sm`}>
              Matikan atau hapus server kapan saja. Tidak ada kontrak dan tidak
              ada biaya setup.
            </p>
            <div aria-hidden className="mt-6 flex h-20 items-end gap-1">
              {hourlyBars.map((h, hour) => (
                <Grow
                  key={hour}
                  delay={0.35 + hour * 0.03}
                  style={{ height: `${h}%` }}
                  className={`flex-1 rounded-sm ${
                    hour >= 8 && hour < 16 ? "bg-amber-400" : "bg-white/10"
                  }`}
                />
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Contoh: menyala 8 dari 24 jam, hanya 8 jam yang ditagih.
            </p>
          </Reveal>

          {/* Docker */}
          <Reveal
            as="article"
            lift
            delay={180}
            className={`rounded-3xl p-5 sm:p-7 ${glass} ${liftCard}`}
          >
            <h3 className={cardTitle}>Deploy lewat Docker</h3>
            <p className={cardDesc}>
              Project dibungkus jadi container otomatis.
            </p>
            <pre className="mt-5 overflow-hidden rounded-xl bg-slate-950/70 p-3 font-mono text-[11px] leading-relaxed text-slate-400">
              <span className="text-amber-400">$</span> cloudrent deploy{"\n"}
              <span className="text-emerald-400">container berjalan</span>
              <motion.span
                aria-hidden
                className="ml-1 inline-block h-3 w-1.5 translate-y-0.5 bg-amber-400"
                animate={{ opacity: [1, 1, 0, 0] }}
                transition={{
                  duration: 1.1,
                  times: [0, 0.5, 0.5, 1],
                  repeat: Infinity,
                }}
              />
            </pre>
          </Reveal>

          {/* Naik paket */}
          <Reveal
            as="article"
            lift
            delay={270}
            className={`rounded-3xl p-5 sm:p-7 ${glass} ${liftCard}`}
          >
            <h3 className={cardTitle}>Naik paket saat ramai</h3>
            <p className={cardDesc}>
              Mulai kecil, pindah ke paket lebih besar saat traffic naik.
            </p>
            <div aria-hidden className="mt-5 flex h-14 items-end gap-2">
              <Grow delay={0.35} className="h-[30%] flex-1 rounded-sm bg-white/10" />
              <Grow delay={0.5} className="h-[60%] flex-1 rounded-sm bg-white/20" />
              <Grow delay={0.65} className="h-full flex-1 rounded-sm bg-amber-400" />
            </div>
          </Reveal>

          {/* Dashboard */}
          <Reveal
            as="article"
            lift
            delay={90}
            className={`rounded-3xl p-5 sm:col-span-2 sm:p-7 ${glass} ${liftCard}`}
          >
            <h3 className={cardTitle}>Semua server di satu dashboard</h3>
            <p className={`${cardDesc} max-w-sm`}>
              Lihat status setiap server dan total biaya tanpa pindah halaman.
            </p>
            <div aria-hidden className="mt-6 flex flex-wrap gap-2">
              {fleet.map((tone, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={viewport}
                  transition={{
                    duration: 0.45,
                    delay: 0.35 + i * 0.045,
                    ease: [0.2, 0.9, 0.3, 1.3],
                  }}
                  className={`h-6 w-6 rounded-md ${tone}`}
                />
              ))}
            </div>
          </Reveal>

          {/* Angka layanan */}
          <Reveal
            as="article"
            lift
            delay={180}
            className={`rounded-3xl p-5 sm:col-span-2 sm:p-7 ${glass} ${liftCard}`}
          >
            <dl className="grid h-full grid-cols-2 content-center gap-x-6 gap-y-6">
              {specs.map((s) => (
                <div key={s.label}>
                  <dd
                    style={display}
                    className="text-3xl font-semibold tracking-tight text-white"
                  >
                    {s.value}
                  </dd>
                  <dt className="mt-1 text-sm text-slate-500">{s.label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Cara kerja: urutan nyata, jadi diberi nomor */}
      <section className="pb-16 lg:pb-28">
        <Reveal
          as="h2"
          style={display}
          className="max-w-md text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl"
        >
          Tiga langkah sampai server aktif
        </Reveal>

        <ol className="mt-8 grid gap-8 sm:mt-12 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 140} className="relative md:pt-8">
              <span
                aria-hidden
                className="absolute left-0 top-0 hidden h-px w-full bg-white/10 md:block"
              />
              <Grow
                axis="x"
                delay={0.3 + i * 0.14}
                className="absolute left-0 top-0 hidden h-px w-10 bg-amber-400 md:block"
              />
              <p
                style={display}
                className="text-6xl font-semibold tabular-nums text-amber-400"
              >
                {i + 1}
              </p>
              <h3 className="mt-4 text-lg font-semibold text-white">
                {step.title}
              </h3>
              <p className="mt-2 max-w-xs leading-relaxed text-slate-400">
                {step.desc}
              </p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Paket */}
      <section className="pb-16 lg:pb-28">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2
            style={display}
            className="max-w-md text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl"
          >
            Harga jelas, tagihan per jam
          </h2>
          <Link
            to="/plans"
            className="min-h-11 content-center text-sm font-medium text-amber-400 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Bandingkan semua paket
          </Link>
        </Reveal>

        {isLoading && (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl bg-white/5"
              />
            ))}
          </div>
        )}

        {plans && plans.length > 0 && (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan, i) => (
              <Reveal key={plan.id} lift delay={i * 90} className="[&>*]:h-full">
                <PlanCard plan={plan} onRent={handleRent} />
              </Reveal>
            ))}
          </div>
        )}

        {plans && plans.length === 0 && (
          <p className="mt-10 text-slate-400">
            Belum ada paket yang tersedia. Coba lagi beberapa saat lagi.
          </p>
        )}
      </section>

      {/* Estimasi biaya */}
      <Reveal as="section" className="pb-20 lg:pb-28">
        <CostEstimator pricePerHour={cheapest} />
      </Reveal>

      {/* CTA */}
      <Reveal
        as="section"
        className="mb-6 rounded-3xl bg-amber-400 px-5 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-20"
      >
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end sm:gap-8">
          <div>
            <h2
              style={display}
              className="max-w-xl text-balance text-3xl font-semibold leading-[1.05] tracking-tight text-slate-950 sm:text-5xl"
            >
              Sewa server pertamamu hari ini
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-900/75">
              Pilih paket, jalankan project, dan matikan atau hapus server
              kapan saja.
            </p>
          </div>
          <Link
            to={isAuthenticated ? "/plans" : "/register"}
            className={btnDark}
          >
            {isAuthenticated ? "Sewa server" : "Mulai sekarang"}
          </Link>
        </div>
      </Reveal>
    </MotionConfig>
  );
};

export default Beranda;
