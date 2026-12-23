import { useCallback, useEffect, useState } from 'react';
import { api, type User } from './api';

export function Dashboard() {
  const [d, setD] = useState<any>(null);
  useEffect(() => { api('/dashboard').then(setD); }, []);
  if (!d) return <p>Loading…</p>;
  const bars = (title: string, items: [string, number][]) => (
    <div className="panel p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {!items.length && <p className="text-slate-500">Nothing to show yet.</p>}
      {items.map(([name, n]) => <div key={name} className="mb-2 grid grid-cols-[7rem_1fr_2rem] items-center gap-2">
        <span>{name}</span><span className="h-2 rounded bg-slate-100"><span className="block h-2 rounded bg-brand transition-all" style={{ width: `${(n / Math.max(...items.map(i => i[1]))) * 100}%` }} /></span><span className="text-right">{n}</span>
      </div>)}
    </div>
  );
  return (
    <div className="space-y-4">
      <dl className="panel grid grid-cols-2 gap-4 p-5 md:grid-cols-5">
        {[['Total tickets', d.total], ['Resolved', d.resolved], ['Overdue', d.overdue], ['Avg. hours to resolve', d.avgHours ?? 'None'], ['Avg. rating', d.avgRating ?? 'None']].map(([k, v]) =>
          <div key={k}><dt className="text-slate-500">{k}</dt><dd className={`text-2xl font-semibold ${k === 'Overdue' && v ? 'text-red-600' : ''}`}>{v}</dd></div>)}
      </dl>
      <div className="grid gap-4 lg:grid-cols-2">
        {bars('Tickets by status', d.byStatus.map((s: any) => [s.status, s.count]))}
        {bars('Open tickets by agent', d.workload.map((w: any) => [w.name, w.open]))}
      </div>
    </div>
  );
}

export function Knowledge({ user }: { user: User }) {
  const [q, setQ] = useState('');
  const [list, setList] = useState<any[]>([]);
  const load = useCallback(() => api(`/articles?q=${encodeURIComponent(q)}`).then(setList), [q]);
  useEffect(() => { load(); }, [load]);
  async function publish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    await api('/articles', Object.fromEntries(new FormData(form)));
    form.reset(); load();
  }
  return (
    <div className="max-w-3xl space-y-4">
      <input className="field" placeholder="Search help articles" value={q} onChange={e => setQ(e.target.value)} />
      {!list.length && <p className="text-slate-500">No articles found.</p>}
      {list.map(a => <details key={a.id} className="panel p-4"><summary className="cursor-pointer font-medium">{a.title}</summary><p className="fade mt-2 whitespace-pre-wrap">{a.body}</p></details>)}
      {user.role !== 'requester' && (
        <form onSubmit={publish} className="panel space-y-2 p-4">
          <input className="field" name="title" placeholder="Article title" required />
          <textarea className="field" name="body" rows={4} placeholder="Steps to solve the problem" required />
          <button className="btn">Publish article</button>
        </form>
      )}
    </div>
  );
}
