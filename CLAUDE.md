# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Quinieleros Club Fantasy is a fantasy football web app for Liga MX (with multi-league expansion planned). Users create fantasy teams under a 100M budget, manage lineups before each jornada (matchweek), and compete in private leagues based on real player performance.

**Current Status**: Frontend landing page implemented; backend, database, and core fantasy features are next.

## Tech Stack

- **Frontend**: Angular 21+ with TypeScript, standalone components, SCSS
- **Backend** (planned): Node.js + Express + TypeScript, hexagonal architecture
- **Database** (planned): PostgreSQL with Prisma ORM
- **Auth** (planned): Custom email/password with bcrypt + JWT in HTTP-only cookies
- **Validation** (planned): Zod
- **Testing**: Vitest (backend), Angular default setup (frontend)
- **Package Manager**: npm
- **Local Database** (planned): Docker Compose

## Development Commands

### Frontend (from `/frontend` directory)
```bash
npm start              # Start dev server (ng serve)
npm run build          # Production build
npm run watch          # Watch mode for development
npm test               # Run tests
```

### Backend (not yet created)
When created, backend will live in `/backend` with similar npm scripts for dev server, build, and tests.

### Database (not yet created)
Prisma migrations will manage schema in `/database`:
```bash
npm run db:migrate     # Run migrations (planned)
npm run db:seed        # Seed initial data (planned)
```

## Repository Structure

```
quinieleros-fantasy/
├── frontend/          # Angular app (currently implemented)
│   ├── src/
│   │   ├── app/
│   │   │   ├── pages/         # Route pages
│   │   │   ├── components/    # Reusable components
│   │   │   ├── app.routes.ts  # Route configuration
│   │   │   └── app.ts         # Root component
│   │   ├── styles.scss        # Global styles
│   │   └── main.ts            # Bootstrap
│   └── package.json
├── backend/           # Node.js API (not yet created)
├── database/          # Prisma schema, migrations, seeds (not yet created)
├── docs/              # Architecture documentation
│   ├── PRODUCT_REQUIREMENTS.md
│   ├── TECHNICAL_ARCHITECTURE.md
│   └── DATABASE_SCHEMA.md
└── docker-compose.yml (planned)
```

## Key Architecture Principles

### Frontend Architecture
- **Standalone Components**: No NgModules; use standalone components with explicit imports
- **Component Structure**: Each component has `.ts`, `.html`, `.scss`, and `.spec.ts` files
- **Routing**: Lazy-loaded route components in `app.routes.ts`
- **No State Management Library**: Use Angular services with RxJS/signals instead of NgRx
- **Multilingual**: Spanish default, i18n support from the start
- **Responsive**: Mobile-first design (bottom nav on mobile, sidebar on desktop)

### Backend Architecture (when implementing)
- **Hexagonal Architecture**: Organize by domain boundaries, not technical layers
- **Feature Module Structure**: Each feature contains:
  - `domain/` - entities, value objects, business rules
  - `application/` - use cases
  - `infrastructure/` - Prisma adapters, external services
  - `interfaces/` - HTTP controllers, DTOs
- **Core Modules**: `auth`, `users`, `leagues`, `tournaments`, `clubs`, `players`, `coaches`, `fantasy-teams`, `private-leagues`

### Database Design (when implementing)
- **Multi-League from Start**: Data model supports Liga MX + future leagues (La Liga, Premier League, etc.)
- **One Active Tournament per League**: Historical tournaments retained
- **Immutable Snapshots**: Lock lineup at jornada start; calculate points from snapshots, not current team
- **Incomplete Teams Allowed**: Users can save incomplete rosters; missing spots score 0
- **Fixed Prices**: Player prices don't change during tournament

## Critical Business Rules

### Fantasy Team Rules
- 15 players: 2 GK, 5 DEF, 5 MID, 3 FWD + 1 coach (free, doesn't count toward budget/club limit)
- 100M budget with fixed player prices
- Max 3 players from same club
- Team name required, unique per tournament, locked after first jornada
- Incomplete teams allowed; selected starters score 100%, bench 50%, unassigned 0%

### Lineup Rules
- 11 starters + 4 bench, with formations: 4-4-2, 4-3-3, 3-5-2, 5-3-2, 5-4-1
- Captain (2x points) and vice-captain (2x if captain plays 0 min) must be starters
- Entire jornada locks at first match kickoff
- No changes allowed after lock

### Scoring
- **Minutes**: 1-59 min (+1), 60+ min (+2)
- **Goals**: GK/DEF (+6), MID (+5), FWD (+4)
- **Assists**: +3 (may be unavailable from API)
- **Clean sheets**: GK/DEF (+4, requires 60+ min), MID (+1)
- **GK saves**: +1 per 3 saves, +5 penalty saved
- **Negatives**: Yellow (-1), Red (-3), Own goal (-2), Penalty missed (-2), Every 2 goals conceded (-1, requires 60+ min)
- **Coach**: Win (+3), Draw (+1), Loss (0)
- **Bench**: 50% of calculated player points
- All tournaments use same scoring rules in MVP

### Private Leagues
- Invite-code only, max 100 members
- Total-points standings only (head-to-head is post-MVP)
- Users can join before creating team (appear as "Sin equipo")
- One fantasy team can join multiple private leagues
- League owner can remove members only before first jornada lock

## Important Constraints

### MVP Scope
- **In Scope**: Liga MX only, email/password auth, private leagues (total-points), admin data entry, CSV import (players/prices/coaches/fixtures)
- **Post-MVP**: Global rankings, head-to-head leagues, Google login, email verification, password reset, dynamic pricing, chips/wildcards, mobile apps

### Data Entry
- MVP starts with manual admin entry + CSV imports
- Sports API integration is post-MVP (architecture supports generic provider adapters)
- CSV imports require validate-and-preview before save; no errors/warnings allowed

### Admin Corrections
- Admins can correct match stats post-publish
- Corrections recalculate affected players, teams, and standings
- Audit trail required for all admin changes
- Users see correction notices in-app

## Component Naming Conventions

- Use kebab-case for file names: `hero-section.ts`, `cta-section.ts`
- Component class names in PascalCase: `HeroSection`, `CtaSection`
- Selector prefix: `app-` (configured in angular.json)

## Key Files to Review

Before making changes to core features, review:
- `docs/PRODUCT_REQUIREMENTS.md` - Detailed business rules, user flows, validation rules
- `docs/TECHNICAL_ARCHITECTURE.md` - Stack decisions, module structure, build order
- `docs/DATABASE_SCHEMA.md` - Complete schema with all tables, constraints, validation rules

## Testing Approach

- Frontend: Angular default test setup with component specs
- Backend (when created): Vitest for unit/integration tests
- E2E tests are post-MVP

## Deployment Plan (Not Yet Configured)

- Frontend: Vercel (static hosting)
- Backend: Render (Node.js host)
- Database: Neon PostgreSQL (managed)
- Environments: Local (Docker Compose) → Staging → Production

## Common Patterns

### When Adding Frontend Components
1. Create component with `.ts`, `.html`, `.scss`, `.spec.ts`
2. Use standalone component pattern with explicit imports
3. Follow mobile-first responsive design
4. Support Spanish language by default

### When Implementing Backend Features (future)
1. Start with domain models and business rules
2. Create use cases in application layer
3. Add Prisma repository in infrastructure
4. Expose HTTP controller in interfaces
5. Validate requests with Zod schemas

### When Modifying Database (future)
1. Update Prisma schema
2. Create migration with `npx prisma migrate dev`
3. Update seed script if needed
4. Document changes if they affect business logic

## Multi-League Architecture

While MVP focuses on Liga MX only:
- Database schema supports multiple leagues from day 1
- Each league can have one active tournament
- Clubs, players, coaches are scoped to leagues
- Tournament switcher planned in UI (shows all active tournaments)
- User's last selected tournament persisted for cross-device continuity
