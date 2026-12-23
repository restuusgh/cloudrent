import React, { useState } from 'react'
import { FaGithub } from 'react-icons/fa'
import { FcGoogle } from 'react-icons/fc'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { destinationAfterAuth } from '@/lib/roles'

const glass =
  'border border-white/15 bg-white/[0.07] backdrop-blur-2xl backdrop-saturate-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),inset_0_-1px_1px_rgba(255,255,255,0.1),0_24px_60px_rgba(0,0,0,0.45)]'

const field =
  'w-full rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm text-white placeholder:text-white/35 outline-none shadow-[inset_0_2px_6px_rgba(0,0,0,0.25)] transition focus:border-cyan-200/50 focus:bg-white/10 focus:ring-4 focus:ring-cyan-300/15'

const checkbox =
  'h-4 w-4 cursor-pointer appearance-none rounded-full border border-white/30 bg-white/10 transition checked:border-4 checked:border-cyan-400 checked:bg-white focus-visible:ring-2 focus-visible:ring-cyan-200/60'

const label = 'mb-1.5 block text-xs font-medium text-white/75'

const Register = () => {
  const { register, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const from = (location.state as { from?: string } | null)?.from

  // Sudah login: jangan tampilkan form lagi
  if (user) {
    return <Navigate to={destinationAfterAuth(user.role, from)} replace />
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak sama')
      return
    }
    setError('')
    setIsSubmitting(true)
    try {
      const created = await register(name.trim(), email.trim(), password)
      navigate(destinationAfterAuth(created.role, from), { replace: true })
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Gagal membuat akun. Coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSocial = (provider: 'google' | 'github') => {
    // TODO: hubungkan ke OAuth
    console.log(`Lanjutkan dengan ${provider}`)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-4">
      {/* Gumpalan warna di belakang kaca */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-fuchsia-500/50 blur-3xl motion-safe:animate-pulse" />
        <div className="absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-cyan-400/40 blur-3xl motion-safe:animate-pulse [animation-delay:1s]" />
        <div className="absolute left-1/2 top-1/3 h-72 w-72 rounded-full bg-indigo-500/50 blur-3xl" />
        <div className="absolute left-[calc(50%-15rem)] top-[18%] h-32 w-32 rounded-full bg-gradient-to-br from-sky-300 to-violet-600" />
        <div className="absolute bottom-[14%] left-[calc(50%+7rem)] h-40 w-40 rounded-full bg-gradient-to-br from-pink-400 to-orange-400" />
      </div>

      <main className={`relative w-full max-w-sm rounded-[2.5rem] p-6 sm:p-7 ${glass}`}>
        {/* Kilau pantulan di tepi atas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"
        />

        <header className="mb-5 text-center">
          <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${glass}`}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-5 w-5 text-white"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="16" height="7" rx="2.5" />
              <rect x="4" y="13" width="16" height="7" rx="2.5" />
              <path d="M8 7.5h.01M8 16.5h.01" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Buat Akun CloudRent</h1>
          <p className="mt-1 text-xs text-white/55">Daftar untuk mulai menyewa server</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="name" className={label}>
              Nama Lengkap
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama kamu"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="email" className={label}>
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className={field}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className={label}>
                Kata Sandi
              </label>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 karakter"
                className={field}
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className={label}>
                Ulangi Sandi
              </label>
              <input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ketik ulang"
                className={field}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-white/60">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className={checkbox}
            />
            Tampilkan kata sandi
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-white/60">
            <input
              type="checkbox"
              required
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className={checkbox}
            />
            Saya setuju dengan syarat dan ketentuan
          </label>

          {error && (
            <p role="alert" className="text-center text-xs text-pink-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="group relative w-full overflow-hidden rounded-full border border-white/30 bg-white/20 py-2.5 text-sm font-semibold text-white shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_10px_30px_rgba(34,211,238,0.2)] backdrop-blur-xl transition hover:bg-white/30 focus-visible:ring-4 focus-visible:ring-cyan-300/30 active:scale-[0.98]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/30 blur-md transition-all duration-700 group-hover:left-[120%]"
            />
            <span className="relative">{isSubmitting ? 'Memproses…' : 'Daftar'}</span>
          </button>
        </form>

        <div className="my-3 flex items-center gap-3 text-xs text-white/40">
          <span className="h-px flex-1 bg-white/15" />
          atau
          <span className="h-px flex-1 bg-white/15" />
        </div>

        <div className="flex justify-center gap-4">
          <button
            type="button"
            onClick={() => handleSocial('google')}
            aria-label="Lanjutkan dengan Google"
            title="Lanjutkan dengan Google"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)] backdrop-blur-xl transition hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-cyan-300/30 active:scale-95"
          >
            <FcGoogle className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleSocial('github')}
            aria-label="Lanjutkan dengan GitHub"
            title="Lanjutkan dengan GitHub"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)] backdrop-blur-xl transition hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-cyan-300/30 active:scale-95"
          >
            <FaGithub className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-white/40">
          Dengan melanjutkan, kamu menyetujui syarat dan ketentuan
        </p>

        <p className="mt-5 text-center text-xs text-white/50">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-medium text-white hover:underline"
          >
            Masuk
          </Link>
        </p>
      </main>
    </div>
  )
}

export default Register