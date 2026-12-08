import { handlers } from '../../../../auth';
import { signInLimit } from '../../../../adapters/auth-rate-limit';
import type { NextRequest } from 'next/server';

export const GET = handlers.GET;

export async function POST(request: NextRequest): Promise<Response> {
  if (new URL(request.url).pathname !== '/api/auth/callback/credentials') return handlers.POST(request);
  try {
    const length = Number(request.headers.get('content-length') ?? '0');
    if (length > 4096) return Response.json({ url: new URL('/sign-in?error=InvalidRequest', request.url).href }, { status: 413 });
    const body = await request.clone().text();
    if (body.length > 4096) return Response.json({ url: new URL('/sign-in?error=InvalidRequest', request.url).href }, { status: 413 });
    const username = new URLSearchParams(body).get('username') ?? '';
    const limit = await signInLimit(request, username);
    if (!limit.allowed) return Response.json({ url: new URL('/sign-in?error=RateLimited', request.url).href }, {
      status: 429,
      headers: { 'Retry-After': String(limit.retryAfterSeconds), 'Cache-Control': 'no-store' },
    });
    return handlers.POST(request);
  } catch {
    return Response.json({ url: new URL('/sign-in?error=Unavailable', request.url).href }, { status: 503 });
  }
}
