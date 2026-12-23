import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { JWT_SECRET } from '../config.js';
import { run, get } from '../db.js';
import { HttpError } from '../middleware/errors.js';

const router = Router();
const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 });
const session = u => ({ token: jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: '8h' }), user: { id: u.id, name: u.name, role: u.role, team_id: u.team_id } });

router.post('/register', limit, async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (![name, email, password].every(v => typeof v === 'string' && v.trim()) || password.length < 6) throw new HttpError(400, 'Name, email and a 6+ character password are required');
  if (await get('SELECT 1 FROM users WHERE email=?', email)) throw new HttpError(409, 'Email already registered');
  const { insertId } = await run("INSERT INTO users(name,email,password,role) VALUES (?,?,?,'requester')", name, email, bcrypt.hashSync(password, 10));
  res.status(201).json(session(await get('SELECT * FROM users WHERE id=?', insertId)));
});
router.post('/login', limit, async (req, res) => {
  const u = await get('SELECT * FROM users WHERE email=?', String(req.body?.email));
  if (!u || !u.active || !bcrypt.compareSync(String(req.body?.password), u.password)) throw new HttpError(401, 'Invalid credentials');
  res.json(session(u));
});
export default router;
