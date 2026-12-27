import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { query } from '@/lib/db'
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  isAdminAuthorized,
  signSessionToken,
} from '@/lib/auth'

interface UserRow {
  id: string
  email: string
  password_hash: string
  role: string
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    const { rows } = await query<UserRow>(
      'SELECT id, email, password_hash, role FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [email]
    )

    const userRow = rows[0]
    if (!userRow) {
      return NextResponse.json({ error: 'Invalid login credentials.' }, { status: 401 })
    }

    const passwordMatches = await bcrypt.compare(password, userRow.password_hash)
    if (!passwordMatches) {
      return NextResponse.json({ error: 'Invalid login credentials.' }, { status: 401 })
    }

    const sessionUser = {
      id: userRow.id,
      email: userRow.email,
      role: userRow.role,
    }

    const token = await signSessionToken(sessionUser)
    const response = NextResponse.json({
      user: sessionUser,
      isAdmin: isAdminAuthorized(sessionUser),
    })

    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions())
    return response
  } catch (err) {
    console.error('[POST /api/auth/login] Error:', err)
    return NextResponse.json({ error: 'Failed to authenticate.' }, { status: 500 })
  }
}
