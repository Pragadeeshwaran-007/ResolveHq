import { Router } from 'express';
import multer from 'multer';
import { allow } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';
import * as repo from '../repositories/ticketRepo.js';
import * as service from '../services/ticketService.js';

const router = Router();
const upload = multer({
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'].includes(file.mimetype)
    ? cb(null, true) : cb(new HttpError(400, 'Only PNG, JPG, PDF or TXT files')),
});
router.param('id', async (req, res, next, id) => {
  req.ticket = await repo.findVisible(req.user, Number(id));
  if (!req.ticket) throw new HttpError(404, 'Ticket not found');
  next();
});

router.get('/', async (req, res) => res.json(await repo.list(req.user, req.query)));
router.post('/', upload.single('file'), async (req, res) => res.status(201).json(await service.create(req.user, req.body ?? {}, req.file)));
router.get('/:id', async (req, res) => res.json({ ...req.ticket, ...await repo.details(req.ticket.id) }));
router.get('/:id/files/:file', async (req, res) => {
  const f = await repo.findFile(req.ticket.id, Number(req.params.file));
  if (!f) throw new HttpError(404, 'File not found');
  res.attachment(f.filename).send(Buffer.from(f.data));
});
router.post('/:id/assign', allow('lead', 'admin'), async (req, res) => { await service.assign(req.user, req.ticket, req.body?.assignee_id); res.json({ ok: true }); });
router.post('/:id/status', async (req, res) => { await service.changeStatus(req.user, req.ticket, req.body ?? {}); res.json({ ok: true }); });
router.post('/:id/escalate', allow('agent', 'lead', 'admin'), async (req, res) => { await service.escalate(req.user, req.ticket); res.json({ ok: true }); });
router.post('/:id/comments', async (req, res) => {
  const body = String(req.body?.body ?? '').trim();
  if (!body) throw new HttpError(400, 'Comment is empty');
  await repo.addComment(req.ticket.id, req.user.id, body);
  res.status(201).json({ ok: true });
});
export default router;
