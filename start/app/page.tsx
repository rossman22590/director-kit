'use client';
import { useEffect, useRef, useState } from 'react';

type Kind = 'video' | 'image';
type Job = { id: string; kind: Kind; prompt: string; status: string; stage: string | null; progress: number | null; error: string | null };
const DONE = ['done', 'error', 'cancelled'];
const WORD: Record<string, string> = { queued: 'Waiting in line', running: 'Rendering', done: 'Ready', error: 'Failed', cancelled: 'Cancelled' };

export default function Home() {
  const [kind, setKind] = useState<Kind>('video');
  const [prompt, setPrompt] = useState('');
  const [aspect, setAspect] = useState('16:9');
  const [duration, setDuration] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [health, setHealth] = useState<{ ok: boolean; text: string } | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const live = useRef<Job[]>([]);
  live.current = jobs;

  // Is Director running and is the key right? Asked once when the page opens.
  useEffect(() => {
    fetch('/api/health').then(async (r) => { const j = await r.json(); setHealth({ ok: r.ok, text: r.ok ? 'Director is running' : j.error }); })
      .catch(() => setHealth({ ok: false, text: 'This app\'s own server does not answer.' }));
  }, []);

  // Every 3 seconds, ask about the jobs that are not finished yet.
  useEffect(() => {
    const t = setInterval(async () => {
      for (const job of live.current.filter((j) => !DONE.includes(j.status))) {
        try {
          const r = await fetch(`/api/jobs/${job.id}`); const j = await r.json();
          const next = r.ok ? { status: j.status, stage: j.stage, progress: j.progress, error: j.error } : r.status === 404 ? { status: 'error', error: j.error } : {};
          setJobs((all) => all.map((x) => (x.id === job.id ? { ...x, ...next } : x)));
        } catch { /* the next round tries again */ }
      }
    }, 3000);
    return () => clearInterval(t);
  }, []);

  async function go() {
    setError(''); setBusy(true);
    try {
      const r = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, prompt, aspect, duration }) });
      const j = await r.json();
      if (!r.ok) setError(j.error || 'Director did not take the job.');
      else { setJobs((all) => [{ id: j.id, kind, prompt: prompt.trim(), status: j.status || 'queued', stage: null, progress: null, error: null }, ...all]); setPrompt(''); }
    } catch { setError('This app\'s own server does not answer.'); }
    setBusy(false);
  }

  return (
    <main>
      <header>
        <span className="logo" aria-hidden="true" />
        <div><h1>Director Start</h1><p>Videos and pictures from your own Director API</p></div>
        {health && <span className={'led ' + (health.ok ? 'up' : 'down')}><i />{health.text}</span>}
      </header>

      <section className="card">
        <label htmlFor="prompt" hidden>What do you want to see?</label>
        <textarea id="prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={kind === 'video' ? 'A red fox runs through fresh snow at sunrise, the camera follows low beside it' : 'Portrait of an old fisherman with a white beard, soft window light'} />
        <div className="row">
          <div className="seg" role="group" aria-label="What to make">
            <button type="button" className={kind === 'video' ? 'on' : ''} onClick={() => setKind('video')}>Video</button>
            <button type="button" className={kind === 'image' ? 'on' : ''} onClick={() => setKind('image')}>Picture</button>
          </div>
          <select aria-label="Shape" value={aspect} onChange={(e) => setAspect(e.target.value)}>
            <option value="16:9">Wide 16:9</option><option value="9:16">Tall 9:16</option><option value="1:1">Square 1:1</option>
          </select>
          {kind === 'video' && (
            <select aria-label="Length" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
              <option value={5}>5 seconds</option><option value={10}>10 seconds</option><option value={15}>15 seconds</option>
            </select>
          )}
          <button className="go" onClick={go} disabled={busy || !prompt.trim()}>{busy ? 'Sending' : kind === 'video' ? 'Make video' : 'Make picture'}</button>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
      </section>

      {jobs.length === 0 && <p className="empty">Nothing made yet. Type a sentence above.</p>}
      {jobs.map((j) => {
        const file = `/api/jobs/${j.id}/file?kind=${j.kind}`;
        return (
          <section className="card job" key={j.id}>
            <b>{j.prompt}</b>
            <small>{WORD[j.status] || j.status}{j.stage && !DONE.includes(j.status) ? ` · ${j.stage}` : ''}</small>
            {!DONE.includes(j.status) && <div className="bar"><i className={typeof j.progress === 'number' ? 'known' : ''} style={typeof j.progress === 'number' ? { width: `${Math.round(Math.min(1, j.progress > 1 ? j.progress / 100 : j.progress) * 100)}%` } : undefined} /></div>}
            {j.status === 'error' && <p className="err">{j.error || 'Director could not make this one.'}</p>}
            {j.status === 'done' && (j.kind === 'video' ? <video src={file} controls autoPlay loop muted playsInline /> : <img src={file} alt={j.prompt} />)}
            {j.status === 'done' && <a href={file} download={`director-${j.id}.${j.kind === 'video' ? 'mp4' : 'png'}`}>Download</a>}
          </section>
        );
      })}
    </main>
  );
}
