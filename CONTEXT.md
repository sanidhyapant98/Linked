# CONTEXT.md — Linked

## Project Overview
**Linked** is a TinyURL-style link management application. Users sign in/log in, submit long URLs to generate short links, and view a ledger (history) of all their shortened links with click statistics per day. Users can modify existing links and copy short links to clipboard.

## Core Features
1. **Authentication**: User sign-up, sign-in, login (session/JWT based).
2. **Link Shortening**: Accept a long URL, generate a unique short code, store mapping.
3. **Ledger / History Page**: List all links created by the logged-in user.
4. **Click Statistics**: Track how many times each short link was clicked, broken down by day.
5. **Modify Link**: Update the destination URL of an existing short link.
6. **Copy Link**: Copy the short link to clipboard.

## Tech Stack
| Layer | Technology |
|-------|------------|
| Database | PostgreSQL |
| ORM | Prisma ORM |
| Backend | ExpressJS (Node.js) |
| Frontend | ReactJS |
| Containerization | Docker for app services (optional) |
| CI/CD | GitHub Actions (planned) |
| Image Registry | Amazon ECR (planned) |
| Deployment | Amazon EC2 + Amazon RDS (planned) |

## Current State
- Backend directory: `backend/` (empty — to be scaffolded)
- Frontend directory: `frontend/` (empty — to be scaffolded)
- PostgreSQL runs locally on the host; the backend can run locally or in Docker Compose
- Prisma schema to be defined under `backend/prisma/`

## Local Development Architecture
```
React Front (3000) <----> Express API (5000) <----> Local PostgreSQL (5432)
```

When running the backend directly on the host, set `DATABASE_URL` in `backend/.env` to use `localhost`. When running it through Docker Compose, the backend connects to the host database through `host.docker.internal`.

## Future Deployment Roadmap
1. Dockerize backend and frontend (multi-stage builds).
2. Add GitHub Actions CI (lint, test, build).
3. Build and push backend/frontend images to Amazon ECR.
4. Deploy backend to Amazon EC2.
5. Migrate database to Amazon RDS (PostgreSQL).
6. Configure environment variables and secrets.

## Directory Structure (planned)
```
Linked/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── utils/
│   │   └── index.ts
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.tsx
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
├── docker-compose.yml
├── .github/workflows/
├── CONTEXT.md
└── TASKS.md
```
