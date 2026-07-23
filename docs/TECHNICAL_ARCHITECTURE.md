# Quinieleros Club Fantasy - Technical Architecture

## 1. Architecture Goals

The platform should be built as a maintainable web application that can support multiple football leagues, one active tournament per league, fantasy scoring, private leagues, total-points standings, and admin-driven data correction.

Primary goals:

- Multi-league and multi-tournament from the start.
- Reliable scoring and recalculation.
- Clear separation between public user features and admin workflows.
- API-provider flexibility.
- Multilingual UI, Spanish by default.
- MVP-first implementation without blocking future monetization and mobile support.

## 2. Recommended Stack

Recommended MVP stack:

- Frontend: Angular with TypeScript.
- UI framework: Angular Material.
- Backend: Node.js with Express and TypeScript.
- Database: PostgreSQL.
- ORM: Prisma.
- Authentication: Custom email/password auth with bcrypt and JWT stored in HTTP-only cookies.
- Google login: post-MVP; custom Google OAuth can be added later without using a paid auth provider.
- API validation: Zod.
- Package manager: npm.
- Local database: Docker Compose running PostgreSQL.
- Background jobs: simple scheduled Node scripts for MVP; Redis and BullMQ can be added later.
- Backend tests: Vitest.
- Frontend tests: Angular default test setup.
- Hosting: free/low-cost friendly deployment, with Angular static hosting, a Node API host, and managed PostgreSQL.
- File/log storage: provider-specific object storage if needed later.
- Frontend state management: Angular services with RxJS/signals; do not introduce NgRx in the MVP.

This stack keeps the MVP understandable for a first Node.js app while still separating the Angular frontend from the Express backend. The backend can later grow into a more structured framework or add Redis/BullMQ if scoring, imports, and recalculations become heavier.

Recommended repository structure:

```text
quinielerosclubfantasy/
  frontend/         Angular app
  backend/          Node.js + Express API
  database/         Prisma schema, migrations, seed
  docs/             PRD, architecture, schema
  .env.development
  .env.test
  .env.production
  docker-compose.yml
  package.json
```

Recommended deployment direction:

- Frontend: Vercel.
- Backend: Render.
- Database: Neon PostgreSQL.

This keeps the MVP on a low-cost path while preserving separate deploy surfaces for the SPA, API, and database.

## 2.1 Implementation Conventions

Repository strategy:

- Use a single monorepo for the MVP.
- Keep frontend, backend, and database versioned together.
- Use npm workspaces from the repository root.

Backend architecture style:

- Use a hexagonal architecture approach.
- Organize each backend feature by domain boundary rather than by global technical layer.
- Each feature can contain:
  - `domain/` for entities, value objects, and business rules
  - `application/` for use cases
  - `infrastructure/` for Prisma and external adapters
  - `interfaces/` for HTTP controllers and DTO mapping

Backend feature modules should start with:

- `auth`
- `users`
- `leagues`
- `tournaments`
- `clubs`
- `players`
- `coaches`
- `fantasy-teams`
- `private-leagues`

Environment/config strategy:

- Use per-environment env files rather than one shared `.env`.
- Validate environment variables at application startup.
- Keep frontend and backend environment contracts explicit and documented.

Initial database scope:

- The first Prisma migration should stay minimal and cover only the first playable flow plus private-league basics.
- Include:
  - users
  - auth/session support
  - leagues
  - tournaments
  - clubs
  - players
  - coaches
  - fantasy teams
  - fantasy lineup/selection tables
  - private leagues
  - private league members
- Leave notifications, audit logs, stats ingestion, CSV-import tracking, and correction batches to later migrations.

Initial API slice:

- The first API contract set should focus only on the first end-to-end user flow.
- Include:
  - auth endpoints
  - current-user/profile endpoint
  - active tournaments list + selected tournament handling
  - team draft/create/save endpoints
  - `Mi Equipo` read endpoint
- Add private league endpoints immediately after this first slice is working.

## 3. High-Level Components

Frontend app:

- Public landing/login.
- Tournament selector.
- Responsive app shell with mobile bottom navigation and desktop sidebar.
- Inicio dashboard.
- Team builder.
- Jornada lineup editor.
- Player search/filtering.
- Private league pages.
- Reglas page.
- User profile/settings.
- In-app notifications with header bell and unread count.
- Admin dashboard.
- Angular Material components for tables, forms, dialogs, navigation, and admin workflows.
- Angular i18n or a translation library for Spanish-first multilingual support.
- Profile/settings UI should stay intentionally small in MVP: display name, language, email display, and logout.
- Locale changes should apply immediately without requiring a new login.
- Reglas can be implemented as a single global page for MVP rather than tournament-scoped content.
- Frontend state should treat the selected tournament as first-class app context.
- Inicio, Mi Equipo, Jornadas, and Mis Ligas should all resolve data from the selected tournament context.
- If the persisted selected tournament is unavailable, route the user to Inicio and clear active tournament context until they choose another active tournament.
- Support a placeholder no-tournament-selected Inicio state for MVP.

Responsive navigation:

- Mobile-first layout.
- Mobile uses bottom navigation: Inicio, Mi Equipo, Jornadas, Ligas, Mas.
- Mas menu includes Reglas, Perfil, Admin for admins only, and Cerrar sesion.
- Desktop uses a collapsible left sidebar with icons and labels.
- Desktop header shows tournament context, current jornada status, and user menu.
- Admin uses the same shell and appears as a role-gated section.
- The tournament switcher lives in the shared header and lists all active tournaments.

Backend API:

- Authentication/session APIs.
- Tournament and league APIs.
- Player/team/coach catalog APIs.
- Fantasy team validation APIs.
- Lineup lock APIs.
- Scoring APIs.
- Private league standings APIs.
- Private league APIs.
- Admin management APIs.
- Manual data-entry APIs.
- CSV import APIs for players and prices.
- Notification APIs for list, mark-read, and mark-all-read.
- Sports API import adapter can be added after core fantasy logic works.
- Zod schemas for request validation.
- Prisma client for database access.
- HTTP-only cookie handling for authenticated browser sessions.
- Persist the user's last selected tournament for cross-device continuity.
- Notifications are in-app only in MVP; email delivery is post-MVP.

Background workers:

- Start as scheduled Node scripts for MVP.
- Recalculate points after manual match stat entry.
- Calculate player fantasy points.
- Calculate fantasy team points.
- Recalculate standings.
- Apply post-publish corrections.
- Pull fixtures, results, and player match stats from a sports API later.
- Move to Redis/BullMQ later if job volume or reliability needs increase.

Database:

- PostgreSQL stores all durable state.
- Scoring calculations should be reproducible from stored match stats and scoring rules.

## 4. Core Domain Model

League:

- Represents a real-world competition family, such as Liga MX or Premier League.

Tournament:

- Represents one season or tournament within a league, such as Apertura 2026.
- Only one active tournament per league.

Club:

- Real-world football club.
- Belongs to a league.

Player:

- Real-world football player.
- Belongs to a club.
- Has a fantasy position and fixed tournament price.

Coach:

- Real-world coach.
- Belongs to a club.
- Free in fantasy team selection.

Fantasy team:

- One per user per tournament.
- Can join multiple private leagues.
- Can be complete or incomplete.
- A complete team has 15 players, 1 coach, 11 starters, 4 bench players, captain, and vice-captain.
- Incomplete teams can still score from selected starters and bench players.
- A fantasy team record can exist with only the team name and no selected roster yet.
- Selected squad players can be starter, bench, or unassigned before lock.
- Unassigned selected players do not score and are not included in scoring snapshots.

Jornada:

- Matchweek or round.
- Locks at kickoff of the first match.

Match:

- Real fixture inside a jornada.
- Used for imports, stats, scoring, and coach results.

Private league:

- Invite-code league created by users.
- Uses total-points ranking in MVP.
- Head-to-head support is post-MVP.
- League membership can exist before fantasy team creation.
- When a team is later created for that tournament, it becomes the team's identity across all private leagues joined in that tournament.
- League members and standings should render team-backed members before `Sin equipo` members.
- When total-points standings are tied at 0 early in the tournament, use league join date as the fallback ordering.

## 5. API Data Integration

The MVP starts with manual admin data entry and CSV imports for clubs, players/prices, coaches, and fixtures. The sports API provider is not finalized, so the architecture should keep a provider adapter layer ready for later.

MVP data entry responsibilities:

- Admin creates leagues, tournaments, clubs, coaches, fixtures, and match stats with forms.
- Admin imports clubs, players and fixed tournament prices, coaches, and fixtures by CSV.
- Admin can correct match stats and recalculate points.

CSV import rules:

- Every CSV import uses a validate-and-preview step before any write operation.
- No CSV import may save data while errors or warnings exist.
- Imports are atomic at the file level for MVP: if the file is not fully clean, nothing is written.
- Sample CSV template downloads are post-MVP.

CSV import behaviors:

- Club import upserts club records and supports alias management.
- Player import upserts players by `player_alias` within a league/source context and updates tournament price data.
- Coach import upserts coaches by `coach_alias`.
- Fixture import upserts matches by tournament + jornada + home club + away club.
- Fixture import can create missing jornadas for the selected tournament based on the CSV `jornada` column.
- Fixture and player imports depend on club alias resolution; unresolved aliases block import.
- Fixture import can create alias mappings during import and persist them for later reuse.
- Fixture CSV `kickoff_at` must use `YYYY-MM-DD HH:mm`, interpreted in `America/Mexico_City`, then stored in UTC.

Match stats ingestion:

- Match stats are entered manually or fetched by an internal source adapter; CSV stat import is out of MVP scope.
- The internal fetch process writes directly into the live match stat tables.
- Incoming fetched stats overwrite existing stats for the same match automatically.
- MVP does not keep before/after snapshots for automatic stat overwrites.
- The architecture should be API-first, with scraping treated as a fallback integration path.
- Define a generic provider adapter contract first, then implement one concrete provider later.
- The first concrete provider is intentionally left undecided until provider research is completed.
- Multiple fetch sources are supported with per-league priority and fallback order.
- One source wins per run for a given match; do not merge fields across providers in MVP.
- If a higher-priority source fails, the same run should continue through the fallback chain until one source succeeds or all fail.
- Persist the winning source for each successful match update.
- Allow admins to disable a source without deleting its configuration.
- Store secrets in environment variables and keep only non-secret configuration plus credential-key references in the database.
- Admin fetch entry points should support single-match, jornada-wide, and all-pending scopes.
- Fetch scope eligibility is limited to matches whose match status is `completed`.
- Manual force-refresh is allowed for completed matches even when stats were already updated.

Future provider adapter responsibilities:

Provider adapter responsibilities:

- Normalize clubs.
- Normalize players.
- Normalize coaches.
- Normalize fixtures.
- Normalize match status.
- Normalize player match stats.
- Normalize cards, goals, own goals, penalties, assists, and saves when available.

Unavailable optional stats:

- Assists can be missing.
- Saves can be missing.
- Missing optional stats are treated as 0 points.

Recommended pattern:

- Store raw API payloads for debugging.
- Store normalized match stats for scoring.
- Keep external provider IDs mapped to internal IDs.
- Keep source-context alias mappings for clubs, players, and coaches so manual CSV imports and later API adapters can share the same identity layer.
- Use per-league source configuration records to drive source order, enable/disable state, and non-secret fetch settings.

## 6. Scoring Engine

The scoring engine should be deterministic.

Inputs:

- Tournament scoring rules.
- Match stats.
- Fantasy team locked lineup snapshot.
- Coach match result.

MVP rules model:

- Use one shared scoring-rules configuration across all tournaments in MVP.
- Per-tournament custom scoring should be designed as a later extension, not implemented in the first build.

Outputs:

- Player match fantasy points.
- Coach match fantasy points.
- Fantasy team match/jornada points.
- Private league standings.

Important implementation detail:

- Use locked lineup snapshots per jornada. Do not calculate historical points from the user's current team, because users can change their team before later jornadas.
- Snapshots can represent complete or incomplete teams.
- Missing roster or lineup spots score 0.
- Snapshot only assigned starters and bench players; omit unassigned selected players from scoring snapshots.

Bench points:

- Calculate player base points.
- Starters receive 100%.
- Bench players receive 50%.
- Captain double applies only to a starting 11 player.
- Vice-captain double applies only if captain plays 0 minutes.
- If no valid captain is selected, no captain bonus is applied.
- Coach is optional for incomplete teams; missing coach scores 0.

Rounding:

- Because bench players score 50%, keep decimal points internally.
- Display one decimal place when needed.

Recalculation triggers:

- Admin can trigger recalculation manually.
- System can trigger recalculation automatically after a finished match stats import or update.
- Automatic and correction-driven recalculations are incremental: recalculate only the affected match, dependent player points, affected fantasy team totals, and impacted total-points standings rows.
- Do not recalculate the full jornada on every match update.

Status modeling:

- Keep match status separate from stats ingestion status.
- Match status covers fixture lifecycle such as scheduled, live, completed, postponed, cancelled, and abandoned.
- Stats status covers fantasy-data lifecycle such as pending, updated, and failed.
- Failed fetch attempts should not mark stats as updated; the match remains pending until a successful stats write completes.

Admin UI treatment:

- Keep both statuses in the data model and business logic.
- Do not surface status badges or labels in the main admin stats view.
- Render stats only when the underlying stats data has been updated.
- Otherwise leave the stats area blank.
- Use inline editable rows for player stat corrections in the admin match view.
- Persist manual edits one player row at a time through explicit save actions.
- Track row-level dirty state in the frontend so unsaved indicators disappear once the row save succeeds.
- Keep recalculation as an explicit match-level command rather than auto-running after each manual row save.
- Match-level recalculation from this screen affects only the current match.
- Success and failure feedback can use lightweight toast notifications; failure does not require an inline error panel.

## 7. Locking And Snapshots

Before jornada lock:

- Users can make unlimited changes under budget.
- Users can reset the team.
- Users can change formation, starters, bench, coach, captain, and vice-captain.
- Users can create the fantasy team name before selecting players.
- Team name is required, unique per tournament, and reserved when the user first saves.
- Once the team name is first saved, it cannot be changed.
- Users can select players without assigning all selected players to starter or bench slots.
- The frontend should support both field and table lineup editing on mobile, with field mode as the default.
- The lineup editor should use action/menu based assignment controls instead of drag-and-drop.
- Auto-complete lineup is a frontend helper backed by the same validation rules; it organizes selected players only and never adds players.
- Auto-complete respects an existing formation when possible, otherwise tries 4-4-2, 4-3-3, 3-5-2, 5-3-2, then 5-4-1.
- Auto-complete chooses starters by highest price within each position, puts remaining players on the bench by highest price, and leaves captain and vice-captain unchanged.
- Formation changes should preserve valid starters where possible, move extra same-position starters to bench, and leave extras unassigned if the bench is full.
- The API must return validation warnings for incomplete teams and unassigned players, but only block saves when hard constraints fail.
- Hard constraints include budget, 3-player club limit, invalid complete formation, captain outside starters, and vice-captain outside starters.
- Team creation supports exactly one draft per tournament.
- Drafts remain `Sin equipo` in league views until the user submits a valid team.
- Drafts are saved only through explicit user actions in MVP. There is no auto-save.
- If the user leaves the screen with unsaved changes, the frontend should ask whether to discard them.
- The builder should open directly in editable mode when a draft exists.
- If no draft or submitted team exists, `Mi Equipo` should first show an empty state and then open the full builder with the team-name field at the top.
- Draft validation should show specific blocking issues instead of a generic incomplete status.
- Submitted teams can be edited directly before lock, but changes are persisted only when the user explicitly clicks `Guardar cambios`.
- Invalid edits to an already active team must not be saved.

At first match kickoff:

- Entire jornada locks.
- Create a lineup snapshot for each fantasy team in the tournament.
- Incomplete teams get snapshots too if selected players pass budget and club-limit validation.
- The first jornada lock is also the point where tournament team names become fixed.

After lock:

- Current team can be edited only for the next unlocked jornada.
- Locked snapshots remain immutable except for admin correction workflows that recalculate points from corrected match data.

## 8. Admin Dashboard

Admin roles:

- Super admin.
- Admin.

Admin features:

- Create and manage leagues.
- Create and manage tournaments.
- Set active tournament per league.
- Manage clubs, players, coaches, and prices.
- CSV import for players and prices.
- Manual fixture and match stat entry.
- Correct match stats.
- Add missing assists or saves.
- Publish/recalculate match points.
- View audit history.

MVP admin scope:

- Keep admin pages utilitarian: tables, forms, CSV import, correction buttons, and recalculation buttons.
- Create the first super admin user through a database seed script.
- Admin user-management screens are post-MVP.

Correction workflow:

1. Admin edits normalized match stat or coach result.
2. System stores audit log.
3. System recalculates affected player and coach points.
4. System recalculates affected fantasy teams.
5. System recalculates private league total-points rankings.
6. Users see correction notice.

## 10. Authentication And Authorization

User authentication:

- Email/password built in the Express backend.
- Registration requires email, password, confirm password, and display name.
- Passwords hashed with bcrypt.
- JWT stored in secure HTTP-only cookies.
- Session lifetime is 7 days.
- Logout clears the session cookie.
- Email verification is not required for MVP.
- Forgot-password/reset-password is post-MVP, but schema should allow adding it later.
- Display name can be changed anytime.
- Google login is post-MVP and can be added with a custom OAuth flow.
- No paid auth provider dependency for MVP.

Authorization:

- Regular users can manage their own fantasy teams.
- Regular users can create and join private leagues.
- Private league ownership is stored per league, not as a global user role.
- Private league owners can view/copy invite links, remove members before the first locked jornada, delete the league only while no other members have joined, and transfer ownership to another current member.
- Private league names are immutable after creation.
- Ownership transfer can happen at any time, requires acceptance, and keeps the same permanent invite link.
- Private league owners cannot edit points, fixtures, or match stats.
- Admin users can access admin dashboard for tournament setup, clubs, players, prices, coaches, jornadas, fixtures, manual stats, CSV import, recalculation, corrections, and audit history.
- Super admins can do everything admins can.
- Admin and super admin user-management screens are post-MVP.
- Admin changes must be audited.

## 9. Internationalization

Use internationalization from the start.

Requirements:

- Spanish default locale.
- English support can be added through translation files.
- Avoid hardcoded user-facing text in components.

Suggested locales:

- es
- en

## 12. Ads

MVP should reserve ad placeholders.

Suggested placements:

- Dashboard sidebar or between content sections.
- Private league standings page.
- Player list/team builder lower section.

Rules:

- Do not let ad placeholders block core fantasy workflows.
- Do not place ads inside dense editing controls.
- Full Google Ads integration can come after MVP.

## 13. Deployment Environments

Recommended environments:

- Local development.
- Staging.
- Production.

Each environment should have:

- Separate database.
- Separate API keys.
- Separate auth configuration.
- Separate sports API credentials.

Local development:

- Docker Compose runs PostgreSQL.
- Backend runs locally with npm scripts.
- Frontend runs locally with Angular CLI npm scripts.
- Prisma migrations manage database schema changes.

Deployment direction:

- Frontend: Netlify, Vercel, Cloudflare Pages, or similar static hosting.
- Backend: Render, Railway, Fly.io, or another low-cost Node host.
- Database: Neon, Supabase PostgreSQL, Railway PostgreSQL, or another managed PostgreSQL provider.
- Exact provider can be decided later; architecture should avoid provider lock-in.

## 14. MVP Build Order

Recommended implementation order:

1. Create monorepo structure with `frontend`, `backend`, and `docs`.
2. Add Docker Compose PostgreSQL for local development.
3. Configure Express, TypeScript, Prisma, Zod, and Vitest in the backend.
4. Configure Angular, Angular Material, and multilingual structure in the frontend.
5. Implement database schema and Prisma migrations.
6. Implement custom email/password authentication with bcrypt and JWT HTTP-only cookies.
7. Add seed script for first admin user.
8. Add admin setup for Liga MX, tournaments, clubs, coaches, fixtures, players, and prices.
9. Add CSV import for players and prices.
10. Build fantasy team builder and validation, including incomplete teams.
11. Implement jornada locks and lineup snapshots.
12. Add manual match stat entry.
13. Implement scoring engine.
14. Add responsive navigation shell and Inicio dashboard.
15. Add private leagues and invite codes.
16. Add private league total-points standings.
17. Add Jornadas, Reglas, and Perfil pages.
18. Add admin correction and audit workflow.
19. Add multilingual polish and ad placeholders.
20. Add sports API import adapter after MVP core logic is stable.
21. Add global tournament rankings post-MVP by reusing tournament totals without a private league filter.
