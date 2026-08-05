// edu-flow-web/proxy.ts
import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Faqat API so'rovlarni proxy qilish
  if (pathname.startsWith('/api')) {
    const backendUrl = new URL(`http://localhost:3000${pathname}`);
    backendUrl.search = request.nextUrl.search;
    return NextResponse.rewrite(backendUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};