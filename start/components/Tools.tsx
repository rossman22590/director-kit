'use client';
import { useEffect, useMemo, useState } from 'react';
import type { Field, Tool } from '@/app/api/schema/route';
import { Job, call, isJob, say } from '@/lib/client';
import JobCard from './JobCard';

type Values = Record<string, string | boolean | FileList | null>;
type Reply = { ok: boolean; status: number; text?: string; media?: { url: string; type: string } };

// Every tool Director's API has, read from Director itself. Pick one, fill in the form, send it.
export default function Tools() {
  const [tools, setTools] = useState<Tool[] | null>(null);
  const [error, setError] = useState('');
  const [find, setFind] = useState('');
  const [pick, setPick] = useState<string>('');
  useEffect(() => {
    fetch('/api/schema').then(async (r) => { const j = await r.json(); if (r.ok) setTools(j.tools); else setError(j.error); }).catch(() => setError('This app\'s own server does not answer.'));
  }, []);
  const shown = useMemo(() => { const q = find.trim().toLowerCase(); return (tools || []).filter((t) => !q || (t.title + ' ' + t.path + ' ' + t.group).toLowerCase().includes(q)); }, [tools, find]);
  const groups = useMemo(() => { const g: Record<string, Tool[]> = {}; for (const t of shown) (g[t.group] ||= []).push(t); return g; }, [shown]);
  const tool = tools?.find((t) => t.id === pick);

  if (error) return <p className="err" role="alert">{error}</p>;
  if (!tools) return <p className="empty">Reading Director's tools</p>;
  return (
    <div className="tools">
      <nav className="card list" aria-label="Tools">
        <input type="search" placeholder={`Search ${tools.length} tools`} value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search tools" />
        {Object.entries(groups).map(([g, list]) => (
          <details key={g} open={!!find || list.some((t) => t.id === pick)}>
            <summary>{g} <span>{list.length}</span></summary>
            {list.map((t) => (
              <button key={t.id} className={t.id === pick ? 'on' : ''} onClick={() => setPick(t.id)} title={t.path}><i className={'m ' + t.method.toLowerCase()}>{t.method}</i>{t.title}</button>
            ))}
          </details>
        ))}
        {shown.length === 0 && <p className="dim">No tool matches.</p>}
      </nav>
      <div>{tool ? <ToolForm key={tool.id} tool={tool} /> : <p className="empty">Pick a tool on the left.</p>}</div>
    </div>
  );
}

function ToolForm({ tool }: { tool: Tool }) {
  const [v, setV] = useState<Values>({});
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState<Reply | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const set = (n: string, x: Values[string]) => setV((o) => ({ ...o, [n]: x }));
  const need = tool.fields.filter((f) => f.required), rest = tool.fields.filter((f) => !f.required);
  const filled = (f: Field) => { const x = v[f.name]; return x instanceof FileList ? x.length > 0 : typeof x === 'boolean' ? true : !!x && String(x).trim() !== ''; };
  const ready = need.every(filled);

  async function send() {
    setBusy(true); setReply(null);
    try {
      let path = tool.path; const q = new URLSearchParams(); const json: Record<string, unknown> = {}; const form = new FormData();
      for (const f of tool.fields) {
        const x = v[f.name]; if (x == null || x === '' || (x instanceof FileList && !x.length)) continue;        // only what you filled in is sent: Director uses its own defaults for the rest
        if (f.where === 'path') { path = path.replace(`{${f.name}}`, encodeURIComponent(String(x))); continue; }
        if (f.where === 'query') { q.set(f.name, String(x)); continue; }
        if (tool.body === 'form') { if (x instanceof FileList) for (const file of Array.from(x)) form.append(f.name, file); else form.append(f.name, String(x)); continue; }
        json[f.name] = f.kind === 'number' ? Number(x) : f.kind === 'json' ? JSON.parse(String(x)) : x;
      }
      const init: RequestInit = { method: tool.method };
      if (tool.body === 'json') { init.headers = { 'Content-Type': 'application/json' }; init.body = JSON.stringify(json); }
      if (tool.body === 'form') init.body = form;
      const r = await call(path + (q.size ? '?' + q : ''), init);
      if (r.blob) setReply({ ok: r.ok, status: r.status, media: { url: URL.createObjectURL(r.blob), type: r.type } });
      else if (!r.ok) setReply({ ok: false, status: r.status, text: say(r.json, r.status) });
      else { if (isJob(r.json) && tool.method !== 'GET') setJobs((all) => [r.json, ...all]); setReply({ ok: true, status: r.status, text: JSON.stringify(r.json, null, 2) }); }
    } catch (e) { setReply({ ok: false, status: 0, text: e instanceof SyntaxError ? 'One of the JSON boxes is not valid JSON.' : 'This app\'s own server does not answer.' }); }
    setBusy(false);
  }

  const input = (f: Field) => {
    const id = 'f-' + f.name, val = v[f.name], hint = f.def != null && f.def !== '' ? `default ${typeof f.def === 'object' ? JSON.stringify(f.def) : f.def}` : '';
    return (
      <div className="field" key={f.where + f.name}>
        <label htmlFor={id}>{f.name}{f.required && <em> needed</em>}</label>
        {f.kind === 'long' ? <textarea id={id} value={String(val ?? '')} onChange={(e) => set(f.name, e.target.value)} placeholder={hint} />
          : f.kind === 'json' ? <textarea id={id} className="mono" value={String(val ?? '')} onChange={(e) => set(f.name, e.target.value)} placeholder={hint || 'JSON, for example ["a", "b"]'} />
          : f.kind === 'choice' ? <select id={id} value={String(val ?? '')} onChange={(e) => set(f.name, e.target.value)}><option value="">{hint || 'Director decides'}</option>{f.choices!.map((c) => <option key={c}>{c}</option>)}</select>
          : f.kind === 'bool' ? <select id={id} value={val == null ? '' : String(val)} onChange={(e) => set(f.name, e.target.value === '' ? null : e.target.value === 'true')}><option value="">{hint || 'Director decides'}</option><option value="true">yes</option><option value="false">no</option></select>
          : f.kind === 'file' || f.kind === 'files' ? <input id={id} type="file" multiple={f.kind === 'files'} onChange={(e) => set(f.name, e.target.files)} />
          : <input id={id} type={f.kind === 'number' ? 'number' : 'text'} step="any" value={String(val ?? '')} onChange={(e) => set(f.name, e.target.value)} placeholder={hint} />}
        {f.help && <p>{f.help}</p>}
      </div>
    );
  };

  return (
    <>
      <section className="card">
        <h2>{tool.title}</h2>
        <code className="path"><i className={'m ' + tool.method.toLowerCase()}>{tool.method}</i>{tool.path}</code>
        {tool.help && <p className="dim help">{tool.help}</p>}
        {need.map(input)}
        {rest.length > 0 && <button className="plain" onClick={() => setMore(!more)} aria-expanded={more}>{more ? 'Hide' : 'Show'} {rest.length} more settings</button>}
        {more && rest.map(input)}
        <div className="row"><button className="go" onClick={send} disabled={busy || !ready}>{busy ? 'Sending' : 'Send'}</button></div>
      </section>
      {jobs.map((j) => <JobCard key={j.id} start={j} />)}
      {reply && (
        <section className="card">
          <small className={reply.ok ? 'dim' : 'err'}>{reply.ok ? 'Director answered' : 'Director said no'}{reply.status ? ` · ${reply.status}` : ''}</small>
          {reply.media && (reply.media.type.startsWith('image/') ? <img className="media" src={reply.media.url} alt="Result" /> : reply.media.type.startsWith('video/') ? <video className="media" src={reply.media.url} controls /> : <audio src={reply.media.url} controls />)}
          {reply.text && <pre>{reply.text}</pre>}
        </section>
      )}
    </>
  );
}
