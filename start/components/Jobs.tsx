'use client';
import { useEffect, useState } from 'react';
import { Job, call, isJob, say } from '@/lib/client';
import JobCard from './JobCard';

// Everything Director has made or is making, newest first.
export default function Jobs() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState('');
  const load = async () => {
    setError('');
    try { const r = await call('/v1/jobs?limit=20'); if (!r.ok) return setError(say(r.json, r.status));
      const list = Array.isArray(r.json) ? r.json : r.json?.jobs || r.json?.items || []; setJobs(list.filter(isJob)); }
    catch { setError('This app\'s own server does not answer.'); }
  };
  useEffect(() => { load(); }, []);
  return (
    <>
      <div className="row top"><span className="dim">The last 20 jobs</span><button className="plain" onClick={load}>Refresh</button></div>
      {error && <p className="err" role="alert">{error}</p>}
      {jobs && jobs.length === 0 && <p className="empty">No jobs yet.</p>}
      {jobs?.map((j) => <JobCard key={j.id} start={j} />)}
    </>
  );
}
