# Quinieleros Club Fantasy - Implementation Roadmap

## 1. Purpose

This document extracts the MVP implementation order into a dedicated planning file so execution can be tracked independently from the product definition and technical architecture documents.

It is aligned with:
- `docs/PRODUCT_REQUIREMENTS.md`
- `docs/TECHNICAL_ARCHITECTURE.md`
- `docs/DATABASE_SCHEMA.md`

## 2. MVP Goal

Deliver the first usable version of Quinieleros Club Fantasy as a multilingual web application, Spanish by default, focused on Liga MX private leagues, fantasy team management, scoring, and rankings.

## 3. MVP Scope Summary

The MVP includes:
- User accounts with email/password.
- Liga MX as the only playable league in the first release.
- One fantasy team per user per tournament.
- Fixed-budget team building with coach selection.
- Private leagues with invite links.
- Total-points standings.
- Admin tools for manual setup, corrections, and imports.
- Reserved ad placeholders.

The MVP excludes:
- Native mobile apps.
- Head-to-head leagues.
- Global tournament rankings.
- Dynamic pricing.
- Paid features and subscriptions.
- Google login.
- Full sports API dependency as the first delivery path.

## 4. Recommended Build Order

1. Create and stabilize the monorepo structure with `frontend`, `backend`, and `docs`.
2. Add Docker Compose PostgreSQL for local development.
3. Configure the backend foundation with Express, TypeScript, Prisma, Zod, and Vitest.
4. Configure the frontend foundation with Angular, Angular Material, and multilingual-ready structure.
5. Implement the database schema and first Prisma migrations.
6. Implement custom email/password authentication with bcrypt and JWT HTTP-only cookies.
7. Add the seed script for the first admin user.
8. Add admin setup for Liga MX, tournaments, clubs, coaches, fixtures, players, and prices.
9. Add CSV import for players and prices.
10. Build the fantasy team builder and rule validation, including incomplete teams.
11. Implement jornada locks and lineup snapshots.
12. Add manual match stat entry.
13. Implement the scoring engine.
14. Add the responsive navigation shell and authenticated Inicio dashboard.
15. Add private leagues and invite links.
16. Add private league total-points standings.
17. Add Jornadas, Reglas, and Perfil pages.
18. Add admin correction and recalculation workflow.
19. Add multilingual polish and ad placeholders.
20. Add the sports API adapter after MVP core logic is stable.
21. Add global tournament rankings as a post-MVP extension by reusing tournament totals without private league filtering.

## 5. Execution Phases

### Phase 1 - Foundation

Focus:
- Monorepo layout
- Local database
- Backend bootstrap
- Frontend bootstrap
- Environment configuration

Deliverable:
- Running frontend and backend projects connected to a local PostgreSQL instance.

### Phase 2 - Core Platform

Focus:
- Prisma schema
- Migrations
- Authentication
- Admin seed user

Deliverable:
- Users can register, sign in, sign out, and access authenticated flows with a stable persistence model.

### Phase 3 - Competition Setup

Focus:
- Admin setup of league, tournament, clubs, coaches, players, prices, and fixtures
- CSV import for supported entities

Deliverable:
- The tournament can be prepared operationally without depending on a final API provider decision.

### Phase 4 - Fantasy Team Core

Focus:
- Team creation
- Team naming rules
- Coach selection
- Budget enforcement
- Formation validation
- Club limit validation
- Incomplete team support
- Explicit save flow

Deliverable:
- A user can create and maintain a valid fantasy team before the jornada lock.

### Phase 5 - Match Resolution

Focus:
- Jornada lock snapshots
- Manual stat entry
- Scoring engine
- Match recalculation flow

Deliverable:
- Completed matches can produce fantasy points correctly and consistently.

### Phase 6 - Social Competition

Focus:
- Private league creation
- Invite links
- Membership
- Total-points standings
- Ownership transfer support

Deliverable:
- Users can organize and compete in private leagues.

### Phase 7 - Product Completion for MVP

Focus:
- Inicio dashboard
- Jornadas page
- Reglas page
- Perfil page
- Notifications
- Multilingual polish
- Ad placeholders
- Admin correction workflow

Deliverable:
- A complete MVP flow ready for internal validation and controlled release.

## 6. Immediate Next Step

Recommended starting point:

1. Scaffold the backend application.
2. Add Prisma and the first schema baseline.
3. Implement authentication.

This is the correct next slice because the first real fantasy workflows depend on stable persistence, identity, and API contracts.

## 7. Post-MVP Priorities

After the MVP is stable, the next likely extensions are:
- Sports API integration as the primary stats source.
- Global tournament rankings.
- Head-to-head private leagues.
- Expanded admin tooling.
- Email notifications.
- OAuth login options.
- Native mobile support.
