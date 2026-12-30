import { NextResponse } from 'next/server';

// Once app.listenr.in points at this project, its front door opens the app instead of the pitch page
export function proxy(request) {
  if (request.headers.get('host')?.startsWith('app.')) return NextResponse.rewrite(new URL('/app', request.url));
}

export const config = { matcher: '/' };
