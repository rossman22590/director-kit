'use client';
import { useEffect, useState } from 'react';
import Quick from '@/components/Quick';
import Tools from '@/components/Tools';
import Jobs from '@/components/Jobs';

const TABS = [['make', 'Make'], ['tools', 'All tools'], ['jobs', 'Jobs']] as const;

export default function Home() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('make');
  const [health, setHealth] = useState<{ ok: boolean; text: string } | null>(null);

  // Is Director running and is the key right? Asked once when the page opens.
  useEffect(() => {
    fetch('/api/health').then(async (r) => { const j = await r.json(); setHealth({ ok: r.ok, text: r.ok ? 'Director is running' : j.error }); })
      .catch(() => setHealth({ ok: false, text: 'This app\'s own server does not answer.' }));
  }, []);

  return (
    <main className={tab === 'tools' ? 'wide' : ''}>
      <header>
        <span className="logo" aria-hidden="true" />
        <div><h1>Director Start</h1><p>Your own Director API, in one small app</p></div>
        {health && <span className={'led ' + (health.ok ? 'up' : 'down')}><i />{health.text}</span>}
      </header>
      <div className="tabs" role="tablist">
        {TABS.map(([id, name]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{name}</button>)}
      </div>
      {tab === 'make' && <Quick />}
      {tab === 'tools' && <Tools />}
      {tab === 'jobs' && <Jobs />}
    </main>
  );
}
