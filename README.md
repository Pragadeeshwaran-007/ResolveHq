# ResolveHQ
Support desk MVP: raise requests, assign agents, track resolution and monitor performance.

## Run
Needs Node 22.13+.

    cd server && cp .env.example .env   # set JWT_SECRET
    npm install && npm start
    node --env-file=.env seed.js        # optional demo data

    cd client && npm install && npm run dev

Demo logins (password `demo123`): requester@demo.com, lead@demo.com, agent@demo.com, admin@demo.com

## Stack
React, TypeScript, Tailwind, Express, MySQL

## Architecture
routes (HTTP) > services (ticket rules) > repositories (ticket SQL), with auth and error middleware.

## Workflow
Open > In Progress > Pending / Resolved > Closed. A requester can close or reopen a resolved ticket.

## Security
bcrypt password hashes, JWT expiry, role and per-ticket access checks, parameterised queries, helmet, CORS allow-list, login rate limit, upload size and type limits.

## Limits and next steps
No email notifications, fixed SLA hours, token kept in localStorage (move to httpOnly cookie), timestamps stored as ISO strings, add automated tests and audit logs for user changes.
