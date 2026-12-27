'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import gsap from 'gsap'
import { Eye, EyeOff, Lock, AlertCircle, ArrowRight, ShieldAlert, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionUser, setSessionUser] = useState<{ email: string } | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }
      )
    }
  }, [])

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/me')
        if (!res.ok) return
        const { user, isAdmin } = await res.json()
        if (user) {
          if (isAdmin) {
            router.push('/osaka-ops/dashboard')
          } else {
            setSessionUser(user)
          }
        }
      } catch {
        // Ignore session check failure
      }
    }
    checkSession()
  }, [router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Invalid login credentials.')
      } else if (data?.user) {
        if (data.isAdmin) {
          router.push('/osaka-ops/dashboard')
        } else {
          setError('Access Denied: Your account does not have administrative privileges.')
          setSessionUser(data.user)
        }
      }
    } catch {
      setError('An unexpected system error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setSessionUser(null)
    setError('')
  }

  return (
    <div className="min-h-screen bg-[#0F1115] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle architectural grid & ambient glow */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#DC2626]/10 blur-[140px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Storefront</span>
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-500">
            OSAKA OPS
          </span>
        </div>

        <div
          ref={cardRef}
          className="bg-white rounded-3xl border border-[#E7E5E4] shadow-2xl overflow-hidden"
        >
          <div className="h-1 bg-[#DC2626]" />

          <div className="p-8 sm:p-10">
            {sessionUser && !error.includes('Denied') ? (
              <div className="text-center space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl font-extrabold text-[#0F1115]">
                  Unauthorized Account
                </h2>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Signed in as <span className="font-semibold text-[#0F1115]">{sessionUser.email}</span>, which does not have admin access.
                </p>
                <Button
                  onClick={handleLogout}
                  className="w-full h-12 bg-[#0F1115] hover:bg-[#171A21] text-white font-semibold rounded-xl"
                >
                  Sign Out & Switch Account
                </Button>
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <div className="w-11 h-11 rounded-xl bg-[#0F1115] text-white flex items-center justify-center mb-5 shadow-sm">
                    <Lock className="w-5 h-5 text-[#DC2626]" />
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F1115] tracking-[-0.03em]">
                    Admin Sign In
                  </h1>
                  <p className="text-sm text-[#78716C] mt-1.5">
                    Sign in to manage products, banners, and gallery assets.
                  </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="email"
                      className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#57534E]"
                    >
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@osakagroup.com"
                      className="h-12 bg-[#FAFAF9] border-[#E7E5E4] focus:border-[#0F1115] focus:bg-white rounded-xl text-sm"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="password"
                      className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#57534E]"
                    >
                      Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="h-12 bg-[#FAFAF9] border-[#E7E5E4] focus:border-[#0F1115] focus:bg-white rounded-xl text-sm pr-11"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#0F1115] transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-[#FEF2F2] border border-red-200 p-3.5 rounded-xl flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <div className="text-xs text-[#DC2626] font-medium leading-relaxed">
                        <p>{error}</p>
                        {sessionUser && (
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="underline font-bold mt-1 block"
                          >
                            Sign out {sessionUser.email}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 bg-[#0F1115] hover:bg-[#DC2626] text-white font-semibold text-sm rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Continue to Dashboard</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-6 pt-6 border-t border-[#F4F4F2] text-center">
                  <Link
                    href="/osaka-ops/signup-internal"
                    className="text-xs font-medium text-[#78716C] hover:text-[#0F1115] transition-colors"
                  >
                    Need to provision an admin account?{' '}
                    <span className="text-[#DC2626] font-semibold">Register here</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
