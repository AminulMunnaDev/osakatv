'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import gsap from 'gsap'
import { Eye, EyeOff, ShieldCheck, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export default function SignupInternal() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [regKey, setRegKey] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showRegKey, setShowRegKey] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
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

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, registrationKey: regKey }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Registration failed.')
      } else {
        alert('Registration successful! You can now log in with your credentials.')
        router.push('/osaka-ops')
      }
    } catch {
      setError('An unexpected system error occurred.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0F1115] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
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
            href="/osaka-ops"
            className="inline-flex items-center gap-2 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-500">
            PROVISIONING
          </span>
        </div>

        <div
          ref={cardRef}
          className="bg-white rounded-3xl border border-[#E7E5E4] shadow-2xl overflow-hidden"
        >
          <div className="h-1 bg-[#DC2626]" />
          <div className="p-8 sm:p-10">
            <div className="mb-8">
              <div className="w-11 h-11 rounded-xl bg-[#0F1115] text-white flex items-center justify-center mb-5 shadow-sm">
                <ShieldCheck className="w-5 h-5 text-[#DC2626]" />
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F1115] tracking-[-0.03em]">
                Create Admin Account
              </h1>
              <p className="text-sm text-[#78716C] mt-1.5">
                Internal security provisioning — requires your registration key.
              </p>
            </div>

            <form onSubmit={handleSignup} className="space-y-5">
              <div className="space-y-1.5">
                <Label
                  htmlFor="email"
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#57534E]"
                >
                  Official Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@osakagroup.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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

              <div className="space-y-1.5">
                <Label
                  htmlFor="regKey"
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DC2626] flex items-center justify-between"
                >
                  <span>Registration Key</span>
                  <span className="bg-[#FEF2F2] text-[#DC2626] px-2 py-0.5 rounded-full text-[9px]">
                    REQUIRED
                  </span>
                </Label>
                <div className="relative">
                  <Input
                    id="regKey"
                    type={showRegKey ? 'text' : 'password'}
                    placeholder="Enter secret key"
                    value={regKey}
                    onChange={(e) => setRegKey(e.target.value)}
                    className="h-12 bg-[#FAFAF9] border-[#E7E5E4] focus:border-[#DC2626] focus:bg-white rounded-xl text-sm pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegKey(!showRegKey)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#DC2626] transition-colors"
                  >
                    {showRegKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-[#FEF2F2] border border-red-200 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-[#DC2626] font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                disabled={loading}
                className="w-full h-12 bg-[#0F1115] hover:bg-[#DC2626] text-white font-semibold text-sm rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {loading ? (
                  'Verifying...'
                ) : (
                  <>
                    <span>Authorize Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
