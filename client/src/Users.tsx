import { useCallback, useEffect, useState } from 'react';
import { api, type User } from './api';

export default function Users({ me, meta }: { me: User; meta: any }) {
  const [users, setUsers] = useState<any[]>([]);
  const [error, setError] = useState('');
  const load = useCallback(() => api('/users').then(setUsers).catch(e => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function save(path: string, body: object) {
    try { await api(path, body); setError(''); await load(); return true; }
    catch (e) { setError((e as Error).message); return false; }
  }
  const roles = ['requester', 'agent', 'lead', 'admin'];
  const teams = meta.teams.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>);
  return (
    <div className="space-y-4">
      <form className="panel grid gap-2 p-4 md:grid-cols-3" onSubmit={async e => {
        e.preventDefault();
        const form = e.currentTarget;
        if (await save('/users', Object.fromEntries(new FormData(form)))) form.reset();
      }}>
        <input className="field" name="name" placeholder="Full name" required />
        <input className="field" name="email" type="email" placeholder="Email" required />
        <input className="field" name="password" type="password" placeholder="Temporary password" minLength={6} required />
        <select className="field" name="role" aria-label="Role" defaultValue="agent">{roles.map(r => <option key={r}>{r}</option>)}</select>
        <select className="field" name="team_id" aria-label="Team">{teams}</select>
        <button className="btn">Add user</button>
      </form>
      {error && <p className="text-red-600">{error}</p>}
      <div className="panel divide-y divide-slate-100">
        {users.map(u => (
          <div key={u.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="mr-auto"><div className="font-medium">{u.name}</div><div className="text-slate-500">{u.email}</div></div>
            <select className="field !w-auto" aria-label="Role" disabled={u.id === me.id} value={u.role}
              onChange={e => save(`/users/${u.id}`, { role: e.target.value, team_id: u.team_id ?? meta.teams[0].id })}>
              {roles.map(r => <option key={r}>{r}</option>)}
            </select>
            {['agent', 'lead'].includes(u.role) && <select className="field !w-auto" aria-label="Team" value={u.team_id} onChange={e => save(`/users/${u.id}`, { role: u.role, team_id: e.target.value })}>{teams}</select>}
            {u.id !== me.id && <button className="btn-quiet hover:!border-red-500 hover:!text-red-600" onClick={() => confirm(`Remove ${u.name}? They will no longer be able to sign in.`) && save(`/users/${u.id}/remove`, {})}>Remove</button>}
          </div>
        ))}
      </div>
    </div>
  );
}
