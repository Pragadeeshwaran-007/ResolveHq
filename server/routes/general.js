import { Router } from 'express';
import { run, all, now } from '../db.js';
import { SLA_HOURS, FLOW } from '../config.js';
import { allow } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';
import { stats } from '../repositories/ticketRepo.js';

const router = Router();
router.get('/meta', async (req, res) => res.json({
  categories: await all('SELECT * FROM categories'), teams: await all('SELECT * FROM teams'), priorities: Object.keys(SLA_HOURS), flow: FLOW,
  agents: req.user.role === 'requester' ? [] : await all("SELECT id,name,team_id,(SELECT COUNT(*) FROM tickets t WHERE t.assignee_id=users.id AND t.status IN ('Open','In Progress','Pending')) AS active_count FROM users WHERE role='agent' AND active=1 ORDER BY active_count,name"),
}));
router.get('/dashboard', allow('agent', 'lead', 'admin'), async (req, res) => res.json(await stats(req.user)));
router.get('/articles', async (req, res) => {
  const q = `%${req.query.q ?? ''}%`;
  res.json(await all('SELECT * FROM articles WHERE title LIKE ? OR body LIKE ? ORDER BY id DESC', q, q));
});
router.post('/articles', allow('agent', 'lead', 'admin'), async (req, res) => {
  const title = String(req.body?.title ?? '').trim(), body = String(req.body?.body ?? '').trim();
  if (!title || !body) throw new HttpError(400, 'Title and body are required');
  await run('INSERT INTO articles(title,body,created_at) VALUES (?,?,?)', title, body, now());
  res.status(201).json({ ok: true });
});
export default router;
