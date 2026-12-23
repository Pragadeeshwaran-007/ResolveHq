const BASE = 'http://localhost:4000/api';
export type User = { id: number; name: string; role: 'requester' | 'agent' | 'lead' | 'admin'; team_id: number | null };

export async function request(path: string, body?: unknown) {
  const token = localStorage.getItem('token');
  const form = body instanceof FormData;
  const res = await fetch(BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && !form ? { 'Content-Type': 'application/json' } : {}) },
    body: form ? body : body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && token) { localStorage.clear(); location.reload(); }
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? 'Request failed');
  return res;
}
export const api = async (path: string, body?: unknown): Promise<any> => (await request(path, body)).json();

export async function download(path: string, name: string) {
  const url = URL.createObjectURL(await (await request(path)).blob());
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}
export const due = (t: any) => {
  if (t.resolved_at) return { text: t.status, tone: 'text-slate-500' };
  const h = Math.round((Date.parse(t.due_at) - Date.now()) / 3600000);
  return h < 0 ? { text: `${-h}h overdue`, tone: 'text-red-600 font-semibold' }
    : { text: `${h}h left`, tone: h <= 8 ? 'text-amber-600 font-medium' : 'text-slate-500' };
};
