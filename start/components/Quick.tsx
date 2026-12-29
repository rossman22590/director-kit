'use client';
import { useState } from 'react';
import { Job, call, isJob, say } from '@/lib/client';
import JobCard from './JobCard';

// The shortest way in: one sentence, one button. It uses two calls of the API: text to video and text to picture.
export default function Quick() {
  const [kind, setKind] = useState<'video' | 'image'>('video');
  const [prompt, setPrompt] = useState('');
  const [aspect, setAspect] = useState('16:9');
  const [duration, setDuration] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState<{ job: Job; label: string }[]>([]);

  async function go() {
    setError(''); setBusy(true);
    const text = prompt.trim();
    const body = kind === 'image' ? { prompt: text, aspect } : { prompt: text, aspect, duration };
    try {
      const r = await call(kind === 'image' ? '/v1/images/text' : '/v1/videos/text', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (r.ok && isJob(r.json)) { setJobs((all) => [{ job: r.json, label: text }, ...all]); setPrompt(''); }
      else setError(say(r.json, r.status));
    } catch { setError('This app\'s own server does not answer.'); }
    setBusy(false);
  }

  return (
    <>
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
      {jobs.map((j) => <JobCard key={j.job.id} start={j.job} label={j.label} />)}
    </>
  );
}
