import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostname = req.headers.get('host') || '';

  // Main domain — customize this
  const mainDomain = process.env.MAIN_DOMAIN || 'localhost:3000';

  // Skip for API routes and static files
  if (
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/favicon') ||
    url.pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Extract subdomain
  const subdomain = hostname
    .replace(`.${mainDomain}`, '')
    .replace(mainDomain, '');

  // If there's a valid subdomain (not empty, not www)
  if (subdomain && subdomain !== 'www' && subdomain !== hostname) {
    // Rewrite to portfolio route: /portfolio/[username]/[...path]
    const portfolioPath = url.pathname === '/' ? '' : url.pathname;
    return NextResponse.rewrite(
      new URL(`/portfolio/${subdomain}${portfolioPath}`, req.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
