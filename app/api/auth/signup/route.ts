import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { query } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body?.password === 'string' ? body.password : ''
    const registrationKey = typeof body?.registrationKey === 'string' ? body.registrationKey : ''

    const expectedKey = process.env.ADMIN_REGISTRATION_KEY
    if (!expectedKey || registrationKey !== expectedKey) {
      return NextResponse.json({ error: 'Invalid Registration Key. Access Denied.' }, { status: 403 })
    }

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 })
    }

    const existing = await query('SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1', [email])
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const { rows } = await query<{ id: string; email: string; role: string }>(
      `INSERT INTO users (email, password_hash, role)
       VALUES ($1, $2, 'admin')
       RETURNING id, email, role`,
      [email, passwordHash]
    )

    return NextResponse.json({ user: rows[0] }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/auth/signup] Error:', err)
    return NextResponse.json({ error: 'Failed to create account.' }, { status: 500 })
  }
}
