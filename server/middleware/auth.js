import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';
import { get } from '../db.js';
import { HttpError } from './errors.js';

export async function authenticate(req, res, next) {
  try {
    const { id } = jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET, { algorithms: ['HS256'] });
    req.user = await get('SELECT id,name,role,team_id FROM users WHERE id=? AND active=1', id);
  } catch { /* handled below */ }
  if (!req.user) throw new HttpError(401, 'Login required');
  next();
}
export const allow = (...roles) => async (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new HttpError(403, 'Not allowed');
  next();
};
