import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_SESSION_COOKIE } from '@/lib/admin-session-cookie';

const intlMiddleware = createMiddleware({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localePrefix: 'always'
});

/** Paths under /admin that must stay reachable without a session. */
const PUBLIC_ADMIN_PATHS = ['/admin/login'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    // Optimistic check only — presence of the cookie, never a verification.
    // The cookie's signature and the `admin` claim are checked server-side in
    // `requireAdminPage()` / `requireAdminApi()`, which is what actually guards
    // the data. This branch exists so anonymous visitors are bounced before the
    // dashboard bundle is ever served to them.
    const hasSession = request.cookies.has(ADMIN_SESSION_COOKIE);
    const isPublicAdminPath = PUBLIC_ADMIN_PATHS.includes(pathname);

    if (!hasSession && !isPublicAdminPath) {
      const loginUrl = new URL('/admin/login', request.url);
      if (pathname !== '/admin') loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (hasSession && isPublicAdminPath) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  // First entry gates the admin console; the second drives next-intl for the
  // public site, skipping API routes, Next internals, and static assets.
  matcher: ['/admin/:path*', '/((?!api|_next|admin|.*\..*).*)']
};
