// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  // // Apply authMiddleware to all API routes except sign-in/sign-up and verify-token
  // if (req.nextUrl.pathname.startsWith('/api') && !req.nextUrl.pathname.includes('/auth')) {
  //   return authMiddleware(req);
  // }
  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
