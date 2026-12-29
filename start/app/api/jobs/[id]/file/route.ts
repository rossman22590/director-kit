import { configured, director, goodId, noKey, problem, unreachable } from '@/lib/director';

// The finished video or picture, passed through this server so the browser never needs the key.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!configured()) return noKey();
  const { id } = await params;
  if (!goodId(id)) return Response.json({ error: 'That is not a job id.' }, { status: 400 });
  const kind = new URL(req.url).searchParams.get('kind') === 'image' ? 'image' : 'video';
  const range = req.headers.get('range');                       // lets the video player skip around
  let r: Response;
  try { r = await director(`/v1/jobs/${id}/${kind}`, { headers: range ? { Range: range } : {} }); } catch { return unreachable(); }
  if (!r.ok && r.status !== 206) return Response.json({ error: await problem(r) }, { status: r.status });
  const headers = new Headers();
  for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges']) { const v = r.headers.get(h); if (v) headers.set(h, v); }
  if (!headers.has('content-type')) headers.set('content-type', kind === 'image' ? 'image/png' : 'video/mp4');
  headers.set('cache-control', 'private, max-age=3600');
  return new Response(r.body, { status: r.status, headers });
}
