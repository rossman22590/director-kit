import { configured, director, noKey, problem, unreachable } from '@/lib/director';

// Is Director running and does the key work?
export async function GET() {
  if (!configured()) return noKey();
  let r: Response;
  try { r = await director('/v1/jobs?limit=1'); } catch { return unreachable(); }
  if (r.status === 401 || r.status === 403) return Response.json({ error: 'Director refused the API key. Copy it again from the Hub page.' }, { status: 401 });
  if (!r.ok) return Response.json({ error: await problem(r) }, { status: r.status });
  return Response.json({ ok: true });
}
