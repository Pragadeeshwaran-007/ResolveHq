import { api } from './api';

export default function WeeklyReport() {
  async function download() {
    try {
      const all: any[] = await api('/tickets');
      const since = Date.now() - 7 * 86400000;
      const recent = (d?: string) => !!d && Date.parse(d) >= since;
      const rows = all.filter(t => !t.resolved_at || recent(t.created_at) || recent(t.resolved_at));
      const open = all.filter(t => !t.resolved_at);
      const keys = ['id', 'subject', 'category', 'priority', 'status', 'assignee', 'created_at', 'resolved_at', 'rating'];
      const lines = [
        ['Weekly report', new Date().toLocaleDateString()],
        ['Created (7 days)', all.filter(t => recent(t.created_at)).length],
        ['Resolved (7 days)', all.filter(t => recent(t.resolved_at)).length],
        ['Open now', open.length],
        ['Overdue now', open.filter(t => Date.parse(t.due_at) < Date.now()).length],
        [], keys, ...rows.map(t => keys.map(k => t[k])),
      ];
      const cell = (v: unknown) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([lines.map(l => l.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
      a.download = 'weekly-report.csv';
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) { alert((e as Error).message); }
  }
  return <button type="button" className="btn-quiet" onClick={download}>Weekly report</button>;
}
