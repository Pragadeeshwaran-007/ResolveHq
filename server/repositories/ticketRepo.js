import { run, get, all, now } from '../db.js';

// Row-level access: the single rule for who sees which tickets
const scope = u => u.role === 'admin' ? ['1=1', []]
  : u.role === 'requester' ? ['t.requester_id=?', [u.id]]
  : u.role === 'lead' ? ['t.team_id=?', [u.team_id]]
  : ['t.assignee_id=?', [u.id]];
const SELECT = `SELECT t.*, c.name category, m.name team, a.name assignee, r.name requester FROM tickets t
  JOIN categories c ON c.id=t.category_id JOIN teams m ON m.id=t.team_id
  JOIN users r ON r.id=t.requester_id LEFT JOIN users a ON a.id=t.assignee_id`;

export async function list(user, query) {
  const [where, params] = scope(user);
  const cond = [where];
  for (const f of ['status', 'category_id', 'priority', 'team_id', 'assignee_id'])
    if (query[f]) { cond.push(`t.${f}=?`); params.push(String(query[f])); }
  if (query.q) { cond.push('(t.subject LIKE ? OR t.description LIKE ?)'); params.push(`%${query.q}%`, `%${query.q}%`); }
  return await all(`${SELECT} WHERE ${cond.join(' AND ')} ORDER BY t.id DESC`, ...params);
}
export async function findVisible(user, id) {
  const [where, params] = scope(user);
  return await get(`${SELECT} WHERE t.id=? AND ${where}`, id, ...params);
}
export const create = async t => (await run(`INSERT INTO tickets(subject,description,category_id,priority,requester_id,team_id,due_at,created_at)
  VALUES (?,?,?,?,?,?,?,?)`, t.subject, t.description, t.categoryId, t.priority, t.requesterId, t.teamId, t.dueAt, now())).insertId;
// column names come only from our own code, never from the request
export const update = (id, fields) => run(`UPDATE tickets SET ${Object.keys(fields).map(k => `${k}=?`)} WHERE id=?`, ...Object.values(fields), id);
export const log = (ticketId, userId, action) => run('INSERT INTO history(ticket_id,user_id,action,created_at) VALUES (?,?,?,?)', ticketId, userId, action, now());
export const addComment = (ticketId, userId, body) => run('INSERT INTO comments(ticket_id,user_id,body,created_at) VALUES (?,?,?,?)', ticketId, userId, body, now());
export const addFile = (ticketId, f) => run('INSERT INTO attachments(ticket_id,filename,mime,data) VALUES (?,?,?,?)', ticketId, f.originalname, f.mimetype, f.buffer);
export const findFile = (ticketId, id) => get('SELECT * FROM attachments WHERE id=? AND ticket_id=?', id, ticketId);
export async function details(id) {
  const joined = table => all(`SELECT x.*, u.name user FROM ${table} x JOIN users u ON u.id=x.user_id WHERE ticket_id=? ORDER BY x.id`, id);
  return { comments: await joined('comments'), history: await joined('history'), attachments: await all('SELECT id,filename FROM attachments WHERE ticket_id=?', id) };
}
export async function stats(user) {
  const [where, p] = scope(user);
  return {
    byStatus: await all(`SELECT status, COUNT(*) count FROM tickets t WHERE ${where} GROUP BY status`, ...p),
    ...await get(`SELECT COUNT(*) total, COUNT(resolved_at) resolved,
      COUNT(CASE WHEN resolved_at IS NULL AND due_at < ? THEN 1 END) overdue,
      ROUND(AVG(TIMESTAMPDIFF(SECOND, CAST(REPLACE(REPLACE(created_at,'T',' '),'Z','') AS DATETIME), CAST(REPLACE(REPLACE(resolved_at,'T',' '),'Z','') AS DATETIME))/3600),1) avgHours, ROUND(AVG(rating),1) avgRating
      FROM tickets t WHERE ${where}`, now(), ...p),
    workload: await all(`SELECT u.name, COUNT(*) open FROM tickets t JOIN users u ON u.id=t.assignee_id
      WHERE ${where} AND t.resolved_at IS NULL GROUP BY u.id`, ...p),
  };
}
