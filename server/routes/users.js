import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { run, get, all } from '../db.js';
import { allow } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';

const router = Router();
router.use(allow('admin'));

// returns [role, teamId]; only agents and leads belong to a team
async function parse({ role, team_id }) {
  if (!['requester', 'agent', 'lead', 'admin'].includes(role)) throw new HttpError(400, 'Invalid role');
  if (!['agent', 'lead'].includes(role)) return [role, null];
  if (!await get('SELECT 1 FROM teams WHERE id=?', Number(team_id))) throw new HttpError(400, 'Choose a team for this role');
  return [role, Number(team_id)];
}
router.get('/', async (req, res) => res.json(await all('SELECT id,name,email,role,team_id FROM users WHERE active=1 ORDER BY id')));
router.post('/', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (![name, email, password].every(v => typeof v === 'string' && v.trim()) || password.length < 6) throw new HttpError(400, 'Name, email and a 6+ character password are required');
  if (await get('SELECT 1 FROM users WHERE email=?', email)) throw new HttpError(409, 'Email already registered');
  await run('INSERT INTO users(name,email,password,role,team_id) VALUES (?,?,?,?,?)', name, email, bcrypt.hashSync(password, 10), ...await parse(req.body));
  res.status(201).json({ ok: true });
});
router.post('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) throw new HttpError(400, 'You cannot change your own role');
  const old = await get('SELECT role,team_id FROM users WHERE id=?', id);
  if (!old) throw new HttpError(404, 'User not found');
  const [role, teamId] = await parse(req.body ?? {});
  await run('UPDATE users SET role=?, team_id=? WHERE id=?', role, teamId, id);
  // free their unresolved tickets so a lead can reassign them
  if (role !== old.role || teamId !== old.team_id) await run('UPDATE tickets SET assignee_id=NULL WHERE assignee_id=? AND resolved_at IS NULL', id);
  res.json({ ok: true });
});
router.post('/:id/remove', async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) throw new HttpError(400, 'You cannot remove yourself');
  await run('UPDATE users SET active=0 WHERE id=?', id);
  await run('UPDATE tickets SET assignee_id=NULL WHERE assignee_id=? AND resolved_at IS NULL', id);
  res.json({ ok: true });
});
export default router;
