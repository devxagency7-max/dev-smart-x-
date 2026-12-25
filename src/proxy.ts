import createMiddleware from 'next-intl/middleware';

// Locale routing only: every page lives under /en or /ar.
export const proxy = createMiddleware({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localePrefix: 'always'
});

export const config = {
  // Skip the API, Next internals and static files (anything with an extension).
  matcher: ['/((?!api|_next|.*\\..*).*)']
};
