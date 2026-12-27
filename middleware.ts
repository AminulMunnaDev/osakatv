import { jwtVerify } from 'jose'
import { NextResponse, type NextRequest } from 'next/server'

const SESSION_COOKIE_NAME = 'osaka_session'

async function getSessionFromRequest(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  if (!token) return null

  try {
    const secret = process.env.SESSION_SECRET || 'osaka-dev-fallback-secret-change-in-production'
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret))
    if (!payload.sub || typeof payload.email !== 'string') return null
    return {
      id: payload.sub,
      email: payload.email,
      role: typeof payload.role === 'string' ? payload.role : 'user',
    }
  } catch {
    return null
  }
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request })

  // Protect admin routes
  if (
    request.nextUrl.pathname.startsWith('/admin') ||
    request.nextUrl.pathname.startsWith('/osaka-ops')
  ) {
    // Allow login page and internal signup page
    if (
      request.nextUrl.pathname === '/admin' ||
      request.nextUrl.pathname === '/osaka-ops' ||
      request.nextUrl.pathname.includes('signup-internal')
    ) {
      return response
    }

    const user = await getSessionFromRequest(request)
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)

    const isWhitelisted = user?.email ? adminEmails.includes(user.email.toLowerCase()) : false
    const isAdmin = Boolean(user && (user.role === 'admin' || isWhitelisted))

    if (process.env.NODE_ENV === 'development') {
      console.log(
        `[Middleware] Path: ${request.nextUrl.pathname} | User: ${user?.email || 'None'} | Admin: ${isAdmin}`
      )
    }

    if (!user || !isAdmin) {
      if (process.env.NODE_ENV === 'development') {
        console.log(
          `[Middleware] Unauthorized access attempt to ${request.nextUrl.pathname}, redirecting to /osaka-ops`
        )
      }
      const url = request.nextUrl.clone()
      url.pathname = '/osaka-ops'
      return NextResponse.redirect(url)
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - Public assets (images, svg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
