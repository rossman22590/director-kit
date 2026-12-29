'use client';
import { useEffect, useState } from 'react';
import { D, FINISHED, Job, WORD, call, say } from '@/lib/client';

// Follows one job: asks Director every 3 seconds until it is done, then shows the video, picture or sound.
export default function JobCard({ start, label }: { start: Job; label?: string }) {
  const [job, setJob] = useState<Job>(start);
  const [lost, setLost] = useState('');
  const over = FINISHED.includes(job.status);

  useEffect(() => {
    if (over && (job.status !== 'done' || job.download_url)) return;
    let stop = false;
    const ask = async () => {
      try { const r = await call(`/v1/jobs/${job.id}`); if (stop) return; if (r.ok && r.json) setJob(r.json); else if (r.status === 404) setLost(say(r.json, 404)); } catch { /* the next round tries again */ }
    };
    ask(); const t = setInterval(ask, 3000);
    return () => { stop = true; clearInterval(t); };
  }, [job.id, over, job.status, job.download_url]);

  const url = job.status === 'done' && job.download_url ? D(job.download_url) : '';
  const kind = /\/image(\?|$)/.test(url) ? 'image' : /\/audio(\?|$)/.test(url) ? 'audio' : /\.zip|\/zip/.test(url) ? 'file' : 'video';
  const name = label || job.title || job.params?.prompt || job.mode || job.id;
  const p = typeof job.progress === 'number' ? Math.min(1, job.progress > 1 ? job.progress / 100 : job.progress) : null;

  return (
    <section className="card job">
      <b title={name}>{name}</b>
      <small>{WORD[job.status] || job.status}{job.stage && !over ? ` · ${job.stage}` : ''} · {job.mode ? job.mode + ' · ' : ''}{job.id}</small>
      {!over && !lost && <div className="bar"><i className={p != null ? 'known' : ''} style={p != null ? { width: `${Math.round(p * 100)}%` } : undefined} /></div>}
      {(job.status === 'error' || lost) && <p className="err">{lost || job.error || 'Director could not make this one.'}</p>}
      {url && kind === 'video' && <video src={url} controls loop muted playsInline />}
      {url && kind === 'image' && <img src={url} alt={name} />}
      {url && kind === 'audio' && <audio src={url} controls />}
      {url && <a href={url} download>Download</a>}
    </section>
  );
}
