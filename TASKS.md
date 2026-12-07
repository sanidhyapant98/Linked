# TASKS.md — Linked

## Phase 1: Project Setup & Docker
- [x] Initialize backend (Express + TypeScript + dotenv)
- [x] Initialize frontend (React + TypeScript + Vite)
- [x] Set up PostgreSQL + Prisma schema (`schema.prisma`)
- [x] Create `docker-compose.yml` (backend, frontend, db)
- [x] Configure `.env.example` files for backend and frontend

## Phase 2: Database & Prisma Models
- [x] Define `User` model (id, email, password, createdAt)
- [x] Define `Link` model (id, originalUrl, shortCode, clicks, userId, createdAt, updatedAt)
- [x] Define `ClickStat` model (id, linkId, clickedAt, date) OR store daily counts
- [x] Run `prisma migrate dev` and generate Prisma client
- [x] Seed optional test data

## Phase 3: Backend APIs (Express)
- [x] Auth: `POST /auth/register`
- [x] Auth: `POST /auth/login`
- [x] Auth middleware (JWT verification)
- [x] Links: `POST /links` (create short link)
- [x] Links: `GET /links` (user's ledger/history)
- [x] Links: `GET /links/:shortCode/stats` (click stats per day)
- [x] Links: `PUT /links/:id` (modify destination URL)
- [x] Redirect: `GET /:shortCode` (redirect + increment click stat)
- [x] Error handling middleware

## Phase 4: Frontend (React)
- [ ] Login page (`/login`)
- [ ] Register page (`/register`)
- [ ] Dashboard / Ledger page (`/dashboard`) — list links + stats
- [ ] Link shortening form
- [ ] Modify link modal/form
- [ ] Copy-to-clipboard button
- [ ] Protected route wrapper (redirect to login if unauthenticated)
- [ ] API service layer (axios/fetch with base URL)

## Phase 5: Integration & Local Testing
- [ ] Connect frontend to backend API
- [ ] Test end-to-end: register → create link → view stats → click → modify → copy
- [ ] Verify Docker Compose brings up all services
- [ ] Validate Prisma migrations in Docker

## Phase 6: CI/CD (Future — GitHub Actions → ECR → EC2/RDS)
- [ ] Add GitHub Actions workflow (lint + test + build)
- [ ] Multi-stage Dockerfile for backend
- [ ] Multi-stage Dockerfile for frontend (Nginx serve)
- [ ] Push images to Amazon ECR
- [ ] Deploy backend to Amazon EC2
- [ ] Migrate DB to Amazon RDS PostgreSQL
- [ ] Configure env vars & secrets on EC2
