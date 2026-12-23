import { get, now } from '../db.js';
import { SLA_HOURS, FLOW } from '../config.js';
import { HttpError } from '../middleware/errors.js';
import * as repo from '../repositories/ticketRepo.js';

const dueIn = priority => new Date(Date.now() + SLA_HOURS[priority] * 3600000).toISOString();

export async function create(user, body, file) {
  const { subject, description, category_id, priority } = body;
  const cat = await get('SELECT * FROM categories WHERE id=?', Number(category_id));
  if (!subject?.trim() || !description?.trim() || !cat || !Object.hasOwn(SLA_HOURS, priority)) throw new HttpError(400, 'Missing or invalid fields');
  const id = await repo.create({ subject, description, categoryId: cat.id, priority, requesterId: user.id, teamId: cat.team_id, dueAt: dueIn(priority) });
  if (file) await repo.addFile(id, file);
  await repo.log(id, user.id, 'Created ticket');
  return { id };
}
export async function assign(user, ticket, assigneeId) {
  const agent = await get("SELECT * FROM users WHERE id=? AND role='agent' AND active=1", Number(assigneeId));
  if (!agent || (user.role === 'lead' && agent.team_id !== user.team_id)) throw new HttpError(400, 'Pick an agent from your team');
  if (ticket.status === 'Closed') throw new HttpError(400, 'Ticket is closed');
  await repo.update(ticket.id, { assignee_id: agent.id, team_id: agent.team_id });
  await repo.log(ticket.id, user.id, `Assigned to ${agent.name}`);
}
export async function changeStatus(user, ticket, { status, rating }) {
  if (!FLOW[ticket.status].includes(status)) throw new HttpError(400, `Cannot move from ${ticket.status} to ${status}`);
  if (user.role === 'requester' && ticket.status !== 'Resolved') throw new HttpError(403, 'You can only close or reopen a resolved ticket');
  const resolved_at = status === 'Resolved' ? now() : status === 'Closed' ? ticket.resolved_at : null;
  const stars = user.role === 'requester' && status === 'Closed' && [1, 2, 3, 4, 5].includes(rating) ? rating : null;
  await repo.update(ticket.id, { status, resolved_at, rating: stars });
  await repo.log(ticket.id, user.id, `Status: ${ticket.status} → ${status}`);
}
export async function escalate(user, ticket) {
  const levels = Object.keys(SLA_HOURS);
  const next = levels[levels.indexOf(ticket.priority) + 1];
  if (!next || ['Resolved', 'Closed'].includes(ticket.status)) throw new HttpError(400, 'Cannot escalate this ticket');
  const due = dueIn(next);
  await repo.update(ticket.id, { priority: next, due_at: due < ticket.due_at ? due : ticket.due_at });
  await repo.log(ticket.id, user.id, `Escalated to ${next}`);
}
