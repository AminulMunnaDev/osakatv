import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

export const SESSION_COOKIE_NAME = 'osaka_session'
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7 // 7 days

export interface SessionUser {
  id: string
  email: string
  role: string
}

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET || 'osaka-dev-fallback-secret-change-in-production'
  return new TextEncoder().encode(secret)
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    sub: user.id,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey())
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    if (!payload.sub || typeof payload.email !== 'string') {
      return null
    }
    return {
      id: payload.sub,
      email: payload.email,
      role: typeof payload.role === 'string' ? payload.role : 'user',
    }
  } catch {
    return null
  }
}

export function isAdminAuthorized(user: SessionUser | null): boolean {
  if (!user) return false
  const adminEmailsRaw = process.env.ADMIN_EMAILS || ''
  const adminEmails = adminEmailsRaw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)

  if (adminEmails.length > 0) {
    return adminEmails.includes(user.email.toLowerCase()) || user.role === 'admin'
  }
  return user.role === 'admin'
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!token) return null
  return verifySessionToken(token)
}

export async function requireAdmin(): Promise<SessionUser | null> {
  const user = await getSessionUser()
  if (!isAdminAuthorized(user)) return null
  return user
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  }
}
