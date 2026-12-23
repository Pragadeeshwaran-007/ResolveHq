import Login from './Login';
import { useEffect, useState } from 'react';
import { api, type User } from './api';
import Tickets from './Tickets';
import Users from './Users';
import { Dashboard, Knowledge } from './Views';

export default function App() {
  const [user, setUser] = useState<User | null>(() => JSON.parse(localStorage.getItem('user') ?? 'null'));
  const [meta, setMeta] = useState<any>(null);
  const [view, setView] = useState('Tickets');
  useEffect(() => { if (user) api('/meta').then(setMeta); }, [user, view]);
  if (!user) return <Login onLogin={setUser} />;
  const tabs = ['Tickets', ...(user.role === 'requester' ? [] : ['Dashboard']), 'Knowledge base', ...(user.role === 'admin' ? ['Users'] : [])];
  return (
    <div className="min-h-screen md:flex">
      <aside className="flex items-center gap-1 bg-rail p-3 text-teal-50 md:w-56 md:flex-col md:items-stretch">
        <div className="mr-auto px-3 text-lg font-semibold md:mr-0 md:py-3"><img src="/icon-round.svg" alt="" className="mr-2 inline h-8 w-8 rounded-lg" />ResolveHQ</div>
        {tabs.map(t => <button key={t} onClick={() => setView(t)} className={`cursor-pointer rounded-md px-3 py-2 text-left transition ${view === t ? 'bg-white/15' : 'hover:bg-white/10'}`}>{t}</button>)}
        <div className="px-3 py-2 md:mt-auto">
          <div className="hidden md:block">{user.name}</div>
          <button className="cursor-pointer text-teal-200 hover:text-white" onClick={() => { localStorage.clear(); location.reload(); }}>Sign out</button>
        </div>
      </aside>
      <main key={view} className="fade min-w-0 flex-1 p-4 md:p-8">
        <h1 className="mb-5 text-2xl font-semibold">{view}</h1>
        {!meta ? <p>Loading…</p> : view === 'Tickets' ? <Tickets user={user} meta={meta} /> : view === 'Dashboard' ? <Dashboard /> : view === 'Users' ? <Users me={user} meta={meta} /> : <Knowledge user={user} />}
      </main>
    </div>
  );
}

