import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  try {
    const host = request.nextUrl.hostname;
    const response = await fetch(`http://${host}:3001/api/setup/status`);
    const { isSetupComplete } = await response.json();

    // 1. If setup NOT complete -> always go to /setup
    if (!isSetupComplete && !pathname.startsWith('/setup')) {
      return NextResponse.redirect(new URL('/setup', request.url));
    }

    // 2. If setup IS complete -> handle dashboard/login
    if (isSetupComplete) {
      if (pathname.startsWith('/setup')) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      
      if (pathname === '/') {
        return NextResponse.redirect(new URL('/login', request.url));
      }
    }
  } catch (error) {
    console.error('Middleware fetch failed:', error);
    // If daemon is down, we might want to show an error or just proceed
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
