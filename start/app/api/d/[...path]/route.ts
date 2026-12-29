import { adminAllowed, configured, director, isAdminPath, noKey, unreachable } from '@/lib/director';

// Passes any call on to Director with your key added, so the browser can use the whole API without ever holding the key.
// The browser calls /api/d/v1/... and Director gets /v1/...
async function pass(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!configured()) return noKey();
  const { path } = await params;
  const p = path.map(encodeURIComponent).join('/');
  if (!/^v1\//.test(p) || path.some((s) => s === '..' || s === '.')) return Response.json({ error: 'Only Director\'s /v1 API is passed on.' }, { status: 404 });
  if (isAdminPath(p) && !adminAllowed()) return Response.json({ error: 'The admin API is switched off in this app. See DIRECTOR_ALLOW_ADMIN in .env.example.' }, { status: 403 });
  const headers: Record<string, string> = {};
  for (const h of ['content-type', 'range', 'accept', 'idempotency-key']) { const v = req.headers.get(h); if (v) headers[h] = v; }
  const hasBody = !['GET', 'HEAD'].includes(req.method);
  let r: Response;
  try {
    r = await director('/' + p + new URL(req.url).search, { method: req.method, headers, body: hasBody ? req.body : undefined, ...(hasBody ? { duplex: 'half' } : {}) } as RequestInit);
  } catch { return unreachable(); }
  const out = new Headers();
  for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'content-disposition']) { const v = r.headers.get(h); if (v) out.set(h, v); }
  return new Response(r.body, { status: r.status, headers: out });
}
export { pass as GET, pass as POST, pass as PUT, pass as PATCH, pass as DELETE };
