const { JWT_SECRET, PORT = 4000, CLIENT_URL = 'http://localhost:5173' } = process.env;
if (!JWT_SECRET) throw new Error('JWT_SECRET is missing in .env');
export { JWT_SECRET, PORT, CLIENT_URL };
export const SLA_HOURS = { Low: 72, Medium: 48, High: 24, Urgent: 4 };
export const FLOW = { Open: ['In Progress'], 'In Progress': ['Pending', 'Resolved'], Pending: ['In Progress', 'Resolved'], Resolved: ['Closed', 'In Progress'], Closed: [] };
