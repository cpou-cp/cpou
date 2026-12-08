import { ZodError } from 'zod';
import { registerUser, UsernameTakenError } from '../../../application/accounts';
import { users } from '../../../adapters/users';
import { registrationLimit } from '../../../adapters/auth-rate-limit';

export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) return Response.json({ error: 'Invalid origin' }, { status: 403 });
  if (!request.headers.get('content-type')?.startsWith('application/json')) return Response.json({ error: 'JSON required' }, { status: 415 });
  const length = Number(request.headers.get('content-length') ?? '0');
  if (length > 4096) return Response.json({ error: 'Request too large' }, { status: 413 });
  try {
    const limit = await registrationLimit(request);
    if (!limit.allowed) return Response.json({ error: 'Too many requests. Try again later.' }, {
      status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds), 'Cache-Control': 'no-store' },
    });
    const raw = await request.text();
    if (raw.length > 4096) return Response.json({ error: 'Request too large' }, { status: 413 });
    const user = await registerUser(users, JSON.parse(raw));
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError || error instanceof SyntaxError) return Response.json({ error: 'Check username, password, and Codeforces handle' }, { status: 400 });
    if (error instanceof UsernameTakenError) return Response.json({ error: 'Username unavailable' }, { status: 409 });
    return Response.json({ error: 'Registration unavailable' }, { status: 500 });
  }
}
