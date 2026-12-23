import { get, run, now } from './db.js';
import * as service from './services/ticketService.js';
import * as repo from './repositories/ticketRepo.js';

if (await get("SELECT 1 FROM tickets WHERE subject='Laptop will not turn on'")) { console.log('Already seeded'); process.exit(); }

const user = role => get('SELECT * FROM users WHERE email=?', `${role}@demo.com`);
const [requester, agent, lead, admin] = await Promise.all(['requester', 'agent', 'lead', 'admin'].map(user));

const category = async name => (await get('SELECT id FROM categories WHERE name=?', name)).id;

async function ticket(subject, cat, priority, steps = []) {
  const { id } = await service.create(requester, { subject, description: `${subject}. Please help.`, category_id: await category(cat), priority });
  if (steps.length) await service.assign(cat === 'Payments' ? admin : lead, await repo.findVisible(admin, id), agent.id);
  if (cat === 'Payments') return id;
  for (const status of steps) await service.changeStatus(status === 'Closed' ? requester : agent, await repo.findVisible(admin, id), { status, rating: 5 });
  return id;
}
const late = await ticket('Laptop will not turn on', 'Hardware', 'Urgent', ['In Progress']);
await repo.update(late, { due_at: new Date(Date.now() - 3 * 3600000).toISOString() });
await ticket('VPN keeps disconnecting', 'Software', 'High', ['In Progress', 'Pending']);
await ticket('Need access to design tool', 'Software', 'Medium');
await ticket('Monitor is flickering', 'Hardware', 'Low', ['In Progress', 'Resolved']);
await ticket('Email not syncing on phone', 'Software', 'Medium', ['In Progress', 'Resolved', 'Closed']);
await ticket('Charged twice for subscription', 'Payments', 'High');

for (const [title, body] of [
  ['Reset your password', '1. Open the sign-in page.\n2. Ask your support team for a reset.\n3. Sign in with the temporary password.'],
  ['Fix a VPN that keeps disconnecting', '1. Check your internet connection.\n2. Restart the VPN client.\n3. Raise a ticket if it still drops.'],
]) await run('INSERT INTO articles(title,body,created_at) VALUES (?,?,?)', title, body, now());
console.log('Demo data added');
process.exit();
