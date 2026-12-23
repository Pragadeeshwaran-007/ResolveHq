import WeeklyReport from './WeeklyReport';
import Subject from './Subject';
import { useCallback, useEffect, useState } from 'react';
import { api, due, type User } from './api';
import Drawer from './Drawer';

export default function Tickets({ user, meta }: { user: User; meta: any }) {
  const [rows, setRows] = useState<any[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(() => api(`/tickets?${new URLSearchParams(filters)}`).then(setRows).catch(e => setError(e.message)), [filters]);
  useEffect(() => { load(); }, [load]);

  const select = (key: string, label: string, options: [string | number, string][]) => (
    <select className="field !w-auto" aria-label={label} onChange={e => setFilters(f => ({ ...f, [key]: e.target.value }))}>
      <option value="">{label}</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select>
  );
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!(data.get('file') as File).size) data.delete('file');
    try { await api('/tickets', data); setCreating(false); setError(''); load(); }
    catch (err) { setError((err as Error).message); }
  }
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="field !w-64" placeholder="Search tickets" onChange={e => setFilters(f => ({ ...f, q: e.target.value }))} />
        {select('status', 'All statuses', Object.keys(meta.flow).map(s => [s, s]))}
        {select('category_id', 'All categories', meta.categories.map((c: any) => [c.id, c.name]))}
        {select('priority', 'All priorities', meta.priorities.map((p: string) => [p, p]))}
        {user.role === 'admin' && select('team_id', 'All teams', meta.teams.map((t: any) => [t.id, t.name]))}
        {['admin', 'lead'].includes(user.role) && select('assignee_id', 'All agents', meta.agents.map((a: any) => [a.id, a.name]))}
        {['lead', 'admin'].includes(user.role) && <WeeklyReport />}
        <button className="btn ml-auto" onClick={() => setCreating(!creating)}>{creating ? 'Cancel' : 'New ticket'}</button>
      </div>
      {error && <p className="mb-3 text-red-600">{error}</p>}
      {creating && (
        <form onSubmit={create} className="panel fade mb-4 grid gap-3 p-4 sm:grid-cols-2">
          <Subject />
          <textarea className="field sm:col-span-2" name="description" rows={3} placeholder="What happened?" required />
          <select className="field" name="category_id">{meta.categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select className="field" name="priority" defaultValue="Medium">{meta.priorities.map((p: string) => <option key={p}>{p}</option>)}</select>
          <input type="file" name="file" accept=".png,.jpg,.jpeg,.pdf,.txt" />
          <button className="btn justify-self-end">Submit ticket</button>
        </form>
      )}
      <div className="panel divide-y divide-slate-100">
        {!rows.length && <p className="p-6 text-slate-500">No tickets match. Clear the filters or create one.</p>}
        {rows.map(t => (
          <button key={t.id} onClick={() => setOpen(t.id)} className="grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 text-left transition hover:bg-teal-50/60 md:grid-cols-[3rem_1fr_6rem_8rem_7rem]">
            <span className="hidden text-slate-400 md:block">#{t.id}</span>
            <span className="min-w-0"><span className="block truncate font-medium">{t.subject}</span><span className="text-slate-500">{t.category}, {t.assignee ?? 'unassigned'}</span></span>
            <span className="chip !hidden md:!inline-block" data-v={t.priority}>{t.priority}</span>
            <span className="chip !hidden md:!inline-block" data-v={t.status}>{t.status}</span>
            <span className={`text-right ${due(t).tone}`}>{due(t).text}</span>
          </button>
        ))}
      </div>
      {open && <Drawer id={open} user={user} meta={meta} onClose={() => setOpen(null)} onChange={load} />}
    </>
  );
}
