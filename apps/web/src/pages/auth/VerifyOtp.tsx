import React, { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { grantReset } from '../../lib/resetSession'

const glass =
  'border border-white/15 bg-white/[0.07] backdrop-blur-2xl backdrop-saturate-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),inset_0_-1px_1px_rgba(255,255,255,0.1),0_24px_60px_rgba(0,0,0,0.45)]'

const field =
  'w-full rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm text-white placeholder:text-white/35 outline-none shadow-[inset_0_2px_6px_rgba(0,0,0,0.25)] transition focus:border-cyan-200/50 focus:bg-white/10 focus:ring-4 focus:ring-cyan-300/15'

const label = 'mb-1.5 block text-xs font-medium text-white/75'

// Sementara, selama belum ada API
const DUMMY_OTP = '123456'

const VerifyOtp = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const email: string | undefined = location.state?.email
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [cooldown, setCooldown] = useState(60)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  // Halaman ini hanya bisa dibuka setelah mengisi email
  if (!email) return <Navigate to="/forget-password" replace />

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (otp !== DUMMY_OTP) {
      setError('Kode OTP salah')
      return
    }
    grantReset()
    navigate('/password-reset', { replace: true })
  }

  const resendOtp = () => {
    // TODO: panggil API kirim ulang OTP
    setOtp('')
    setError('')
    setCooldown(60)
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
              <circle cx="8" cy="15" r="4" />
              <path d="m11 12 8-8M16 7l3 3" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Masukkan Kode OTP</h1>
          <p className="mt-1 text-xs text-white/55">Masukkan 6 digit kode untuk {email}</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="otp" className={label}>
              Kode OTP
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              autoFocus
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/[^0-9]/g, ''))
                setError('')
              }}
              placeholder="000000"
              className={`${field} text-center tracking-[0.5em]`}
            />
          </div>

          {error && (
            <p role="alert" className="text-center text-xs text-pink-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="group relative w-full overflow-hidden rounded-full border border-white/30 bg-white/20 py-2.5 text-sm font-semibold text-white shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_10px_30px_rgba(34,211,238,0.2)] backdrop-blur-xl transition hover:bg-white/30 focus-visible:ring-4 focus-visible:ring-cyan-300/30 active:scale-[0.98]"
          >
            <span className="relative">Verifikasi</span>
          </button>

          <div className="flex justify-between text-xs">
            <a href="/forget-password" className="text-white/60 transition hover:text-white">
              Ganti email
            </a>
            <button
              type="button"
              onClick={resendOtp}
              disabled={cooldown > 0}
              className="text-cyan-200/90 transition hover:text-white disabled:text-white/35"
            >
              {cooldown > 0 ? `Kirim ulang (${cooldown}s)` : 'Kirim ulang OTP'}
            </button>
          </div>
        </form>

        <p className="mt-5 text-center text-xs text-white/50">
          Ingat kata sandimu?{' '}
          <a href="/login" className="font-medium text-white hover:underline">
            Masuk
          </a>
        </p>
      </main>
    </div>
  )
}

export default VerifyOtp