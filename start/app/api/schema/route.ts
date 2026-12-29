import { adminAllowed, configured, director, isAdminPath, noKey, problem, unreachable } from '@/lib/director';

// Director describes its whole API in /openapi.json. This turns that into a short list the page can draw forms from,
// so every tool Director has shows up here by itself, and new ones appear when Director is updated.
export type Field = { name: string; where: 'path' | 'query' | 'body'; required: boolean; kind: 'text' | 'long' | 'number' | 'bool' | 'choice' | 'file' | 'files' | 'json'; choices?: string[]; def?: unknown; help?: string };
export type Tool = { id: string; method: string; path: string; group: string; title: string; help: string; body: 'none' | 'json' | 'form'; fields: Field[] };

type S = Record<string, any>;
let cache: { at: number; tools: Tool[] } | null = null;

function reduce(doc: S): Tool[] {
  const deref = (s: S | undefined, depth = 0): S => {
    if (!s || depth > 8) return {};
    if (s.$ref) return deref(doc.components?.schemas?.[String(s.$ref).split('/').pop()!], depth + 1);
    const alt = (s.anyOf || s.oneOf || []).filter((x: S) => x.type !== 'null');
    if (alt.length) return { ...s, ...deref(alt[0], depth + 1), description: s.description ?? alt[0].description, default: s.default };
    if (s.allOf?.length === 1) return { ...s, ...deref(s.allOf[0], depth + 1) };
    return s;
  };
  const field = (name: string, where: Field['where'], required: boolean, raw: S, help?: string): Field => {
    const s = deref(raw); const binary = (x: S) => x.format === 'binary' || x.contentMediaType === 'application/octet-stream';
    let kind: Field['kind'] = 'text';
    if (binary(s)) kind = 'file';
    else if (s.type === 'array' && binary(deref(s.items))) kind = 'files';
    else if (s.enum) kind = 'choice';
    else if (s.type === 'boolean') kind = 'bool';
    else if (s.type === 'integer' || s.type === 'number') kind = 'number';
    else if (s.type === 'array' || s.type === 'object') kind = 'json';
    else if (/prompt|lyrics|script|text|story|idea|description|notes/i.test(name) || (s.maxLength || 0) > 300) kind = 'long';
    return { name, where, required, kind, choices: s.enum?.map(String), def: s.default ?? undefined, help: (help || s.description || '').slice(0, 600) || undefined };
  };
  const tools: Tool[] = [];
  for (const [path, item] of Object.entries<S>(doc.paths || {})) {
    for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
      const op = item[method]; if (!op) continue;
      if (isAdminPath(path) && !adminAllowed()) continue;
      const fields: Field[] = [...(item.parameters || []), ...(op.parameters || [])].filter((p: S) => p.in === 'path' || p.in === 'query')
        .map((p: S) => field(p.name, p.in, !!p.required || p.in === 'path', p.schema || {}, p.description));
      const content = op.requestBody?.content || {};
      const type = content['application/json'] ? 'json' : content['multipart/form-data'] || content['application/x-www-form-urlencoded'] ? 'form' : 'none';
      if (type !== 'none') {
        const s = deref((content['application/json'] || content['multipart/form-data'] || content['application/x-www-form-urlencoded']).schema);
        for (const [n, v] of Object.entries<S>(s.properties || {})) fields.push(field(n, 'body', (s.required || []).includes(n), v));
      }
      const group = (op.tags?.[0] || path.split('/')[2] || 'other').replace(/^./, (c: string) => c.toUpperCase());
      const doc1 = String(op.description || '').trim();
      tools.push({ id: `${method} ${path}`, method: method.toUpperCase(), path, group, title: op.summary || path, help: doc1.slice(0, 1200), body: type, fields: fields.sort((a, b) => Number(b.required) - Number(a.required)) });
    }
  }
  return tools.sort((a, b) => a.group.localeCompare(b.group) || a.path.localeCompare(b.path));
}

export async function GET() {
  if (!configured()) return noKey();
  if (cache && Date.now() - cache.at < 300_000) return Response.json({ tools: cache.tools });
  let r: Response;
  try { r = await director('/openapi.json'); } catch { return unreachable(); }
  if (r.status === 401 || r.status === 403) return Response.json({ error: 'Director refused the API key. Copy it again from the Hub page.' }, { status: 401 });
  if (!r.ok) return Response.json({ error: await problem(r) }, { status: r.status });
  cache = { at: Date.now(), tools: reduce(await r.json()) };
  return Response.json({ tools: cache.tools });
}
