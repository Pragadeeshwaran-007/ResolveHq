import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PORT, CLIENT_URL } from './config.js';
import { authenticate } from './middleware/auth.js';
import { errorHandler } from './middleware/errors.js';
import auth from './routes/auth.js';
import tickets from './routes/tickets.js';
import general from './routes/general.js';
import users from './routes/users.js';

const app = express();
app.use(helmet(), cors({ origin: CLIENT_URL }), express.json({ limit: '100kb' }));
app.use('/api', auth);
app.use('/api/tickets', authenticate, tickets);
app.use('/api/users', authenticate, users);
app.use('/api', authenticate, general);
app.use(errorHandler);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
