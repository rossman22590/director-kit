import { configured, director, noKey, problem, unreachable } from '@/lib/director';

const ASPECTS = ['16:9', '9:16', '1:1'];

// Starts a video or a picture. Director answers at once with a job; the page then asks how it is going.
export async function POST(req: Request) {
  if (!configured()) return noKey();
  const b = await req.json().catch(() => ({}));
  const prompt = String(b.prompt || '').trim();
  if (!prompt) return Response.json({ error: 'Type what you want to see.' }, { status: 400 });
  const aspect = ASPECTS.includes(b.aspect) ? b.aspect : '16:9';
  const kind = b.kind === 'image' ? 'image' : 'video';
  const body = kind === 'image'
    ? { prompt, aspect }
    : { prompt, aspect, duration: Math.min(15, Math.max(5, Number(b.duration) || 5)) };
  let r: Response;
  try { r = await director(kind === 'image' ? '/v1/images/text' : '/v1/videos/text', { method: 'POST', body: JSON.stringify(body) }); }
  catch { return unreachable(); }
  if (!r.ok) return Response.json({ error: await problem(r) }, { status: r.status });
  const job = await r.json();
  return Response.json({ id: job.id, kind, status: job.status });
}
