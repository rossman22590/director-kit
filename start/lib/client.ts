// Browser-side helpers. Every call goes to this app's own server (/api/d/...), which adds the key and passes it to Director.
export const D = (path: string) => '/api/d' + path;

export type Job = { id: string; status: string; mode?: string; stage?: string | null; progress?: number | null; error?: string | null; download_url?: string | null; params?: { prompt?: string }; title?: string };
export const FINISHED = ['done', 'error', 'cancelled'];
export const WORD: Record<string, string> = { queued: 'Waiting in line', running: 'Rendering', done: 'Ready', error: 'Failed', cancelled: 'Cancelled' };

// Director's errors come as { detail } or { error }. This turns any reply into one plain sentence.
export function say(j: any, status?: number): string {
  if (typeof j?.error?.message === 'string') return j.error.message;
  const d = j?.detail ?? j?.error ?? j?.message;
  if (typeof d === 'string') return d;
  if (Array.isArray(d)) return d.map((x) => (x.loc ? x.loc.slice(1).join('.') + ': ' : '') + (x.msg || JSON.stringify(x))).join('; ');
  if (d) return JSON.stringify(d);
  return status ? `Director answered ${status}.` : 'Something went wrong.';
}

export async function call(path: string, init?: RequestInit): Promise<{ ok: boolean; status: number; json: any; type: string; blob?: Blob }> {
  const r = await fetch(D(path), init); const type = r.headers.get('content-type') || '';
  if (type.includes('json')) return { ok: r.ok, status: r.status, json: await r.json().catch(() => null), type };
  if (/^(image|video|audio)\//.test(type)) return { ok: r.ok, status: r.status, json: null, type, blob: await r.blob() };
  return { ok: r.ok, status: r.status, json: { text: (await r.text()).slice(0, 4000) }, type };
}

// A reply that is a job (it has an id and a status) can be followed until it is done.
export const isJob = (j: any): j is Job => !!j && typeof j === 'object' && typeof j.id === 'string' && typeof j.status === 'string';
