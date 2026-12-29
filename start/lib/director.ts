// The only place that talks to Director. It runs on the server, so the API key never reaches the browser.
const BASE = (process.env.DIRECTOR_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const KEY = process.env.DIRECTOR_API_KEY || '';

export const configured = () => KEY.length > 0;

export function director(path: string, init: RequestInit = {}) {
  return fetch(BASE + path, {
    ...init,
    cache: 'no-store',
    headers: { ...(init.body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Bearer ${KEY}`, ...(init.headers || {}) },
  });
}

// Director's errors come as { detail: "..." } or { error: "..." }. This turns any reply into one plain sentence.
export async function problem(r: Response): Promise<string> {
  const text = await r.text();
  try {
    const j = JSON.parse(text);
    const d = j.detail ?? j.error ?? j.message ?? j;
    if (typeof d === 'string') return d;
    if (Array.isArray(d)) return d.map((x) => x.msg || JSON.stringify(x)).join('; ');
    return JSON.stringify(d);
  } catch {
    return text.slice(0, 300) || `Director answered ${r.status}`;
  }
}

// A call that could not reach Director at all (it is stopped, or the address is wrong).
export const unreachable = () =>
  Response.json({ error: `Director does not answer at ${BASE}. Open Director and press Start Director.` }, { status: 502 });

export const noKey = () =>
  Response.json({ error: 'No API key yet. Copy .env.example to .env.local and paste your key from Director\'s Hub page.' }, { status: 500 });

// Job ids are 12 letters and numbers. Anything else is refused before it is put in an address.
export const goodId = (id: string) => /^[A-Za-z0-9_-]{6,40}$/.test(id);
