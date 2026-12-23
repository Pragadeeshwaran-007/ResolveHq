import CannedReplies from './CannedReplies';
import { useCallback, useEffect, useState } from 'react';
import { api, download, due, type User } from './api';

export default function Drawer({ id, user, meta, onClose, onChange }: { id: number; user: User; meta: any; onClose: () => void; onChange: () => void }) {
  const [t, setT] = useState<any>(null);
  const [text, setText] = useState('');
  const [rating, setRating] = useState(5);
  const [error, setError] = useState('');
  const load = useCallback(() => api(`/tickets/${id}`).then(setT).catch(e => setError(e.message)), [id]);
  useEffect(() => { load(); }, [load]);
  async function act(action: string, body: object) {
    try { await api(`/tickets/${id}/${action}`, body); setError(''); if (action === 'comments') setText(''); await load(); onChange(); }
    catch (e) { setError((e as Error).message); }
  }
  const requester = user.role === 'requester';
  return (
    <div className="fade fixed inset-0 z-10 bg-slate-900/40" onClick={onClose}>
      <section className="slide ml-auto h-full w-full max-w-xl space-y-5 overflow-y-auto bg-white p-6" onClick={e => e.stopPropagation()}>
        <button className="btn-quiet" onClick={onClose}>Close panel</button>
        {error && <p className="text-red-600">{error}</p>}
        {t && <>
          <div>
            <h2 className="text-xl font-semibold">{t.subject}</h2>
            <p className="text-slate-500">#{t.id} by {t.requester}. {t.status}, {t.priority} priority, <span className={due(t).tone}>{due(t).text}</span></p>
            <p className="mt-3 whitespace-pre-wrap">{t.description}</p>
            {t.attachments.map((f: any) => <button key={f.id} className="btn-quiet mt-2" onClick={() => download(`/tickets/${id}/files/${f.id}`, f.filename)}>Download {f.filename}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {['admin', 'lead'].includes(user.role) && t.status !== 'Closed' && (
              <select className="field !w-auto" value={t.assignee_id ?? ''} onChange={e => act('assign', { assignee_id: e.target.value })}>
                <option value="" disabled>Assign to agent</option>
                {meta.agents.filter((a: any) => user.role === 'admin' || a.team_id === user.team_id).map((a: any) => <option key={a.id} value={a.id}>{a.name} ({a.active_count} active)</option>)}
              </select>
            )}
            {requester && t.status === 'Resolved' && (
              <select className="field !w-auto" aria-label="Rating" value={rating} onChange={e => setRating(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>Rating: {n} of 5</option>)}
              </select>
            )}
            {(!requester || t.status === 'Resolved') && meta.flow[t.status].map((s: string) => <button key={s} className="btn" onClick={() => act('status', { status: s, rating })}>Mark {s}</button>)}
            {!requester && !t.resolved_at && t.priority !== 'Urgent' && <button className="btn-quiet" onClick={() => act('escalate', {})}>Escalate</button>}
          </div>
          <div>
            <h3 className="mb-2 font-semibold">Conversation</h3>
            {t.comments.map((c: any) => <div key={c.id} className="mb-2 rounded-md bg-paper p-3"><b className="font-medium">{c.user}</b> <span className="text-slate-400">{new Date(c.created_at).toLocaleString()}</span><p className="whitespace-pre-wrap">{c.body}</p></div>)}
{!requester && <CannedReplies onPick={setText} />}
            <form onSubmit={e => { e.preventDefault(); act('comments', { body: text }); }} className="flex gap-2">
              <input className="field" value={text} onChange={e => setText(e.target.value)} placeholder="Write a reply" required />
              <button className="btn">Send</button>
            </form>
          </div>
          <div>
            <h3 className="mb-2 font-semibold">Activity</h3>
            <ol className="space-y-2 border-l border-slate-200 pl-4">
              {t.history.map((h: any) => <li key={h.id}>{h.action}<span className="block text-slate-400">{h.user}, {new Date(h.created_at).toLocaleString()}</span></li>)}
            </ol>
          </div>
        </>}
      </section>
    </div>
  );
}
