import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';

const intlMiddleware = createMiddleware({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localePrefix: 'always'
});

export function proxy(request: NextRequest) {
  return intlMiddleware(request);
}

export const config = {
  // Match '/' and localized routes, ignoring next static assets, api routes, and the /admin subfolder
  matcher: ['/((?!api|_next|admin|.*\\..*).*)'  ]
};
