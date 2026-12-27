import { NextResponse } from 'next/server'
import { getSessionUser, isAdminAuthorized } from '@/lib/auth'

export async function GET() {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ user: null, isAdmin: false })
  }
  return NextResponse.json({
    user,
    isAdmin: isAdminAuthorized(user),
  })
}
