import { configured, director, goodId, noKey, problem, unreachable } from '@/lib/director';

// How one job is going. Only the fields the page shows are passed on.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!configured()) return noKey();
  const { id } = await params;
  if (!goodId(id)) return Response.json({ error: 'That is not a job id.' }, { status: 400 });
  let r: Response;
  try { r = await director(`/v1/jobs/${id}`); } catch { return unreachable(); }
  if (!r.ok) return Response.json({ error: await problem(r) }, { status: r.status });
  const j = await r.json();
  return Response.json({ id: j.id, status: j.status, stage: j.stage ?? null, progress: j.progress ?? null, error: j.error ?? null });
}
