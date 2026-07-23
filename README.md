# Quinieleros Club Fantasy

Quinieleros Club Fantasy is a multilingual fantasy football web app, Spanish by default, starting with Liga MX and designed to support multiple leagues and tournaments over time.

Users create one fantasy team per active tournament, manage it before each jornada, compete in private leagues, and earn points from real player and coach performance. Global tournament rankings are planned for post-MVP.

## Documentation

- [Product Requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)

## Tech Stack

- Frontend: Angular with TypeScript
- UI: Angular Material
- Backend: Node.js with Express and TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Package manager: npm
- Local database: Docker Compose
- Auth: custom email/password auth with bcrypt and JWT in HTTP-only cookies
- Validation: Zod
- Backend tests: Vitest
- Frontend tests: Angular default test setup
- Background jobs: simple scheduled Node scripts for MVP, Redis/BullMQ later if needed

## Planned Structure

```text
quinielerosclubfantasy/
  frontend/   Angular app
  backend/    Node.js + Express API
  docs/       Product, architecture, and database docs
  docker-compose.yml
```

## MVP Focus

The MVP will focus on:

- User registration and login.
- Tournament and league setup.
- Fantasy team builder under a 100M budget.
- 15-player squads, coach selection, starters, bench, captain, and vice-captain.
- Jornada locking at first kickoff.
- Match scoring after each real match finishes.
- Private leagues with invite links.
- Total-points and head-to-head league standings.
- Admin tools for player data, match stats, scoring corrections, and recalculation.

## Local Development Direction

Initial setup will use:

1. Docker Compose for PostgreSQL.
2. Prisma migrations for database schema.
3. Express API in `backend`.
4. Angular app in `frontend`.
5. npm scripts for install, dev, test, and database tasks.
