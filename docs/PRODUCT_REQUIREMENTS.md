# Quinieleros Club Fantasy - Product Requirements

## 1. Product Summary

Quinieleros Club Fantasy is a serious fantasy football web app where users create fantasy teams for active football tournaments, starting with Liga MX. Users select players under a fixed budget, choose a coach, manage their team before each jornada, and earn points based on real player and coach performance.

The platform must support multiple real leagues over time, such as Liga MX, La Liga, and Premier League. Each real league can have one active tournament at a time, while historical tournaments remain available for records and standings.

## 2. MVP Scope

The MVP is a multilingual web app, Spanish by default, with support for:

- User accounts with email/password.
- Liga MX as the only playable MVP league.
- Multi-league-ready data model for future leagues.
- One active tournament per real league.
- Liga MX regular season and Liguilla support.
- One fantasy team per user per tournament.
- Private leagues with invite codes/links.
- Private league total-points standings.
- Admin dashboard for data management and corrections.
- Reserved Google Ads placements, without full ad integration at launch.

## 3. Out Of Scope For MVP

- Native mobile apps.
- Rankings by country, state, or city.
- Wildcard, Triple Captain, Bench Boost, Free Hit, or similar chips.
- Paid leagues, subscriptions, or prize management.
- Dynamic player pricing.
- Automated substitution rules.
- Google login.
- Sports API automation as the first data-entry path.
- Admin analytics dashboards.
- Admin user-management screens.
- Global tournament rankings and global ranking navigation.

## 4. Tournament Model

The MVP supports Liga MX as the only playable league.

The app architecture and database should remain ready to support multiple competitions/leagues later, for example:

- Liga MX
- La Liga
- Premier League

Each league can have many tournaments, but only one active tournament at a time per league.

Examples:

- Liga MX: Apertura 2026 active
- La Liga: 2026-27 active
- Premier League: 2026-27 active

Tournament history must be retained after a tournament ends.

Users can join a tournament after it has started. Late-joining users score 0 points for jornadas they missed and start scoring from the next unlocked jornada.

## 5. Fantasy Team Rules

Each user has one team per tournament. That same team can join:

- Multiple private leagues in the same tournament.

Team names:

- Team name is required.
- Team name must be unique per tournament.
- Team name is reserved on the first save, including draft save.
- Once the team name is first saved, it cannot be changed.
- Late-joining users create a fixed team name at creation time if the first jornada has already locked.

Roster:

- 15 players total.
- 2 goalkeepers.
- 5 defenders.
- 5 midfielders.
- 3 forwards.
- 1 coach.

Coach:

- Coach is free.
- Coach does not count against the fantasy budget.
- Coach belongs to a real club.

Budget:

- Starting budget is 100M.
- Player prices are fixed for the whole tournament.
- Users may make unlimited roster changes before the jornada locks, as long as the team remains under budget.
- Users can reset the team by removing all selected players.
- Incomplete teams are allowed.
- Selected players must always stay under the 100M budget, even if the team is incomplete.

Club limit:

- Maximum 3 players from the same real club.
- Coach does not count against the 3-player club limit.
- The 3-player-per-club limit applies to selected players even when the team is incomplete.

Incomplete teams:

- Users can save and score with incomplete teams.
- At jornada lock, the app snapshots the selected starters, selected bench players, and coach if present.
- Selected starters score 100%.
- Selected bench players score 50%.
- Selected but unassigned players do not score.
- Missing roster spots score 0.
- Coach is optional for incomplete teams; if no coach is selected, coach points are 0.
- If no valid captain is selected, the team receives no captain double-points bonus.
- Complete teams must follow the full roster and formation rules.

## 6. Lineup Rules

Users select 11 starters and 4 bench players each jornada.

Supported formations:

- 4-4-2
- 4-3-3
- 3-5-2
- 5-3-2
- 5-4-1

Captain and vice-captain:

- Captain must be selected from the starting 11.
- Vice-captain must be selected from the starting 11.
- Captain points are doubled.
- If the captain plays 0 minutes, the vice-captain receives the double-points bonus.

Bench scoring:

- Bench players score 50% of their calculated player points.
- Bench points can be decimal values.
- Points are stored internally as decimals and displayed with one decimal place when needed.
- No automatic substitutions are needed.
- If a player plays 0 minutes, that player receives 0 minutes-related points and any applicable stat points are calculated normally from available data.

Jornada lock:

- The entire fantasy team locks at kickoff of the first real match of the jornada.
- Users can edit freely before lock.
- No team edits are allowed after lock for that jornada.
- Incomplete teams still receive a lineup snapshot at lock if they have selected players and pass budget/club-limit validation.
- Players selected as starters score as starters; players selected as bench score as bench.
- Selected but unassigned players are not included in the scoring snapshot and score 0.
- Missing lineup slots score 0.

## 7. Scoring Rules

Scoring is calculated after each real match finishes. Jornada totals are finalized after all jornada matches are complete.

MVP scope note:

- All tournaments use the same scoring rules in MVP.
- Tournament-specific custom scoring rules are post-MVP.

Minutes:

- 1+ minutes played: +1
- 60+ minutes played: additional +1
- Maximum minutes score: +2

Goals:

- Goalkeeper goal: +6
- Defender goal: +6
- Midfielder goal: +5
- Forward goal: +4

Assists:

- Assist: +3
- If assist data is unavailable from the API, assist points are treated as 0.

Clean sheets:

- Goalkeeper clean sheet: +4
- Defender clean sheet: +4
- Midfielder clean sheet: +1
- Forward clean sheet: 0
- Player must play at least 60 minutes to receive clean sheet points.

Goalkeeper saves:

- Every 3 saves: +1
- Penalty saved: +5
- If saves data is unavailable from the API, save points are treated as 0.
- Penalty missed by opponent but not saved by the goalkeeper gives no goalkeeper bonus.

Negative scoring:

- Yellow card: -1
- Red card: -3
- Own goal: -2
- Penalty missed: -2
- Every 2 goals conceded by goalkeeper/defender: -1, if the player played at least 60 minutes.

Coach scoring:

- Coach team win: +3
- Coach team draw: +1
- Coach team loss: 0
- Coach did not manage the match: 0

Special match statuses:

- Postponed matches: no points are awarded until the match is eventually played. When played, points are added to the original jornada and standings are recalculated.
- Cancelled matches that will not be replayed: no player or coach points are awarded, and the jornada can be finalized without the match.
- Abandoned matches: no points count for MVP.

Player status changes:

- If a player transfers to another club during the tournament, the player keeps his fantasy price.
- Admin updates the player's club.
- From the next unlocked jornada, the new club counts for the 3-players-per-club limit.
- Locked past jornadas keep the old club snapshot.
- If a player leaves the league or becomes inactive, admin marks the player inactive/unavailable.
- Existing fantasy teams can keep an inactive player until they edit their squad.
- Once a user edits the squad, inactive players must be removed before saving.
- Inactive players earn 0 points unless they have valid stats from a previously locked match.

## 8. Leagues And Rankings

Global rankings:

- Global tournament rankings are post-MVP.
- This is expected to be a low-complexity future feature because tournament total points are already calculated for private league standings.
- The future global ranking can reuse the same standings data without filtering by private league ID.
- Future design still needs pagination, search, visibility/privacy rules, and profile display rules.
- Country/state/city rankings are also post-MVP.

Private leagues:

- Users can create private leagues.
- Users join only by invite code/link in MVP.
- Private league member count is capped at 100 in MVP.
- Users can join multiple private leagues with the same tournament team.
- Users can delete a private league they created only if no other members have joined.
- Private league names are unique within a tournament.
- Private league names are permanent once created and cannot be edited.
- Users can join a private league only until the first jornada lock of the tournament.
- League owners can remove members only before the first jornada lock.
- Users can leave a private league only before the first jornada lock.
- Users can join a private league before creating a team.
- Members without a team appear as `Sin equipo`.
- If a user joins multiple private leagues in the same tournament before creating a team, the single team they create later is used automatically in all of those leagues.
- In league member lists, `Sin equipo` members are ordered by join date, oldest first.
- In the members tab, members with teams appear before `Sin equipo` members.
- In the standings tab, members with teams appear before `Sin equipo` members, even when everyone has 0 points.
- Private league standings are ordered by cumulative points, then alphabetically by fantasy team name.
- Private league standings always show unique visible positions `1, 2, 3...` even when points are tied.
- League owners cannot leave a private league unless no other participants have joined.
- League ownership transfer is supported in MVP.
- Ownership transfer can happen at any time to any current member.
- Ownership transfer requires acceptance by the selected member.
- Pending ownership transfers expire after 7 days.
- The current owner can cancel a pending transfer before acceptance.
- The selected member can explicitly reject a transfer request.
- If the selected member leaves the league, the pending transfer is canceled automatically.
- Ownership transfer does not rotate the permanent invite link.

Private league modes:

- Private leagues use total-points standings only in MVP.
- Head-to-head leagues, fixtures, and standings are post-MVP.

## 9. Roles And Permissions

MVP roles:

- User.
- Admin.
- Super Admin.

League Owner:

- League Owner is not a global user role.
- League ownership is a relationship on a specific private league.
- A user can be the owner of one private league and a regular member of another.

User permissions:

- Register, login, and logout.
- Change display name anytime.
- Create one fantasy team per tournament.
- Edit team before jornada lock.
- View own points and history.
- Create private leagues.
- Join private leagues by code/link.
- Leave a private league only before participating in a locked jornada for that league.
- View private league standings and members.
- Manage own basic profile.

League Owner permissions:

- View and copy invite code/link.
- Remove members only before the first locked jornada.
- Delete league only if no other members have joined.
- Transfer ownership to another member.
- View league members and standings.
- League owners cannot manually edit points, fixtures, or match stats.

Admin permissions:

- Manage Liga MX tournament setup.
- Manage clubs.
- Manage players and prices.
- Import players/prices by CSV.
- Manage coaches.
- Manage jornadas and fixtures.
- Enter match stats manually.
- Publish and recalculate points.
- Correct stats after publishing.
- View audit history.
- Admins cannot manage user roles in MVP.

Super Admin permissions:

- Super Admin role exists in the database from MVP.
- MVP seed script creates a Super Admin.
- Super Admin can do everything Admin can.
- Admin user-management screens are post-MVP.

## 10. Registration And Login Flow

Registration required fields:

- Email.
- Password.
- Confirm password.
- Display name.

MVP registration rules:

- No phone number.
- No birthdate.
- No country.
- No email verification required for MVP.
- User can start using the app immediately after registration.

Login and sessions:

- Users log in with email and password.
- Session is stored with JWT in a secure HTTP-only cookie.
- Session lifetime is 7 days.
- After 7 days, the user must log in again.
- Logout clears the session cookie.

Password reset:

- Forgot-password/reset-password flow is not included in the first MVP build.
- Auth schema and implementation should allow password reset support later.

Profile:

- Display name can be changed anytime.
- Team name has separate tournament lock rules and is not controlled from profile.

## 11. Data And Admin

The MVP starts with manual admin data entry so development is not blocked by the sports API provider decision.

MVP admin data entry:

- Manual creation/editing of leagues, tournaments, clubs, coaches, fixtures, and match stats.
- CSV import for players and fixed tournament prices.
- Manual match stat entry for minutes, goals, cards, own goals, penalties, optional assists, and optional saves.

The app can later use a sports API, either public or paid, for:

- Fixtures.
- Teams.
- Players.
- Coaches.
- Lineups.
- Minutes.
- Goals.
- Cards.
- Results.
- Optional assists.
- Optional saves.

Admin dashboard must support:

- Managing leagues and tournaments.
- Activating one tournament per real league.
- Managing clubs, players, coaches, and prices.
- CSV import for players and prices.
- Activating/deactivating players.
- Correcting match stats.
- Entering missing assists or saves.
- Recalculating player, team, and league points.
- Publishing and correcting jornada results.
- Admin users are created manually in the database or seed script for MVP.
- Admin user-management screens are post-MVP.
- MVP admin tools should be utilitarian tables, forms, CSV import, manual fixtures/match stats, correction buttons, and recalculation buttons.

Post-publish corrections:

- Admins can correct scoring after points are published.
- Corrections recalculate affected player points, fantasy team points, and private league standings.
- The system must keep an audit trail of who changed what and when.
- Users should see a small correction notice when standings are updated.

## 12. Navigation And Pages

Responsive navigation is mobile-first.

Mobile navigation:

- Bottom navigation uses icons plus short labels.
- Primary bottom items: Inicio, Mi Equipo, Jornadas, Ligas, Mas.
- Mas opens secondary actions: Reglas, Perfil, Admin for admins only, and Cerrar sesion.

Desktop navigation:

- Desktop uses a left sidebar.
- Sidebar is expanded by default with icons and labels.
- Sidebar can collapse to icons only.
- Desktop header includes tournament context, current jornada status, and user menu.

Main user navigation:

- Inicio.
- Mi Equipo.
- Jornadas.
- Mis Ligas.
- Reglas.
- Perfil.
- Admin, visible only for admin users.

Perfil:

- MVP profile is minimal.
- MVP profile includes display name, email, language, and logout.
- Users can change display name in MVP.
- Users can change language in MVP.
- Language changes apply immediately across the app.
- Email change is post-MVP.
- Password change is post-MVP.

Reglas:

- Reglas is a single global page in MVP.
- The page is not scoped per tournament in MVP because scoring rules are shared across tournaments.

Inicio:

- Current jornada status and lock countdown.
- User team status: complete/incomplete and budget used.
- User jornada points.
- Best/worst private league position summary.
- Upcoming matches.
- Quick actions: edit team, create league, join league.
- Users can explore the app before creating a team, but Inicio should show a strong Crear mi equipo prompt until the user's fantasy team exists.
- Inicio is fully scoped to the currently selected tournament.
- Switching tournaments refreshes all Inicio data for the new tournament context.

Mi Equipo:

- One page with tabs.
- If the user has no fantasy team for the active tournament, Mi Equipo starts with team-name creation.
- Team name is required before selecting players.
- Creating the team name creates the fantasy team record; the roster may remain empty or incomplete.
- Plantilla: choose players and coach, budget, reset team.
- Plantilla player table columns: player, club, position, price, selected status, add/remove action.
- Plantilla player filters: position, club, price range, and search by name.
- Coach selection appears in a separate Plantilla table with coach, club, selected status, and add/remove action.
- Coach is free and does not affect budget.
- Alineacion: starters, bench, formation, captain, vice-captain.
- Alineacion uses a visual field layout on desktop and mobile.
- Mobile Alineacion defaults to Cancha mode and includes a Cancha/Tabla toggle.
- Bench is shown below both field and table views.
- Assigning starters and bench is action/menu based, not drag-and-drop.
- The user manually chooses formation first, then assigns starters and bench players.
- Missing lineup slots are allowed for incomplete teams.
- Complete teams cannot save an invalid formation.
- Changing formation preserves valid starters where possible.
- If a formation change creates too many starters for a position, extra players from that position move to bench.
- If the bench is full, extra players become unassigned and the app shows a warning.
- The user reviews and confirms formation-change effects before saving.
- Auto completar alineacion is an optional helper.
- Auto completar alineacion only organizes already selected squad players; it never buys or adds players.
- If a formation is already selected, Auto completar alineacion respects it when possible.
- If no formation is selected, Auto completar alineacion chooses the first valid formation from this priority order: 4-4-2, 4-3-3, 3-5-2, 5-3-2, 5-4-1.
- Auto completar alineacion selects starters by highest price within each position.
- Remaining players go to the bench sorted by highest price first.
- Auto completar alineacion does not choose captain or vice-captain.
- Puntos: jornada points breakdown.
- Historial: past jornada lineups and scores.
- Tabs remain page-level navigation on mobile and desktop.
- Mobile tabs can horizontally scroll.

Jornadas:

- List of jornadas.
- Match fixtures and results.
- Jornada lock status.
- User points for each jornada.
- Link to the user's lineup snapshot for each jornada.

Mis Ligas:

- List of private leagues the user belongs to.
- Create league button.
- Join league by invite code.
- Each league shows total-points mode in MVP.
- League detail page has tabs for standings and members.
- Mis Ligas is filtered to the currently selected tournament only.

Tournament switching:

- The app supports quick tournament switching from the main header/navigation.
- The tournament switcher shows all active tournaments in the app.
- Users can browse a tournament before creating a team in it.
- If a user switches into a tournament where they do not have a team yet, Inicio and Mi Equipo show strong Crear mi equipo prompts.
- The app remembers the user's last selected tournament across sessions.
- The last selected tournament is persisted on the user profile in the backend so it follows the user across devices.
- If the remembered tournament is no longer available, the app redirects the user to Inicio.
- In that state, Inicio can render a placeholder for the no-tournament-selected combined overview until the exact design is finalized.
- From that placeholder/list, tapping a tournament sets the current tournament context immediately and opens that tournament's scoped Inicio.

Admin:

- Uses the same responsive app shell.
- Admin pages open under the Admin section.
- Admin sub-navigation includes Torneos, Clubes, Jugadores, Entrenadores, Jornadas y Partidos, Estadisticas, Correcciones, and Importar CSV.
- Admin pages should stay simple: tables, forms, import tools, correction buttons, and recalculation buttons.

CSV imports:

- MVP supports CSV import for clubs, players/prices, coaches, and fixtures.
- All CSV imports are strict: no errors and no warnings are allowed before save/import.
- All CSV imports use a validate-and-preview step before any data is written.
- If any row has an error or warning, the whole import is blocked until the file is fully clean.
- Downloadable sample CSV templates are post-MVP.

Club CSV import:

- Required columns: `club_alias`, `club_name`.
- Optional columns: `short_name`, `status`, `logo_file_name`.

Player and price CSV import:

- Required columns: `player_alias`, `player_name`, `club_alias`, `position`, `price`.
- Optional columns: `status`, `shirt_number`.
- Existing players are updated when the alias already exists in the same league/source context.
- Missing players are created when the alias does not exist.
- Player aliases are unique inside a league/source context, not globally.
- Clubs must already exist; unknown `club_alias` values are blocking errors.

Coach CSV import:

- Coaches can be created manually and by CSV import.
- Required columns: `coach_alias`, `coach_name`, `club_alias`.
- Optional columns: `status`.
- Coach import upserts by `coach_alias`.

Fixture CSV import:

- Required columns: `jornada`, `home_club_alias`, `away_club_alias`, `kickoff_at`.
- Optional columns: `venue`, `status`, `home_score`, `away_score`.
- The CSV includes a `jornada` column, and the import can create or update jornadas automatically for the selected tournament.
- Fixture import supports club aliases.
- Club aliases can be managed manually in Admin Clubes and also mapped during fixture import, with new mappings saved for future imports.
- If the same tournament + jornada + home club + away club already exists, the import updates the existing fixture instead of creating a duplicate.
- Empty `status` defaults to `scheduled`.
- `kickoff_at` uses a single CSV format: `YYYY-MM-DD HH:mm`.
- `kickoff_at` is interpreted as Mexico City local time and stored in UTC.
- API-based imports may use different datetime formats later through the provider adapter.

Match stats updates:

- Match stats are not imported by CSV in MVP.
- Match stats can be updated manually by admins.
- Match stats can also be updated by an internal process that fetches data from an external source such as an API or web scraping.
- The internal fetch process writes directly to the live stats tables.
- Fetched stats automatically overwrite existing stats for the same match.
- No before/after audit snapshot is required for automatic stat overwrites in MVP.

Recalculation behavior:

- Recalculation must be available manually for admins.
- Recalculation can also run automatically after a finished match import or update.
- Automatic recalculation after match completion affects only the impacted match and dependent points and standings, not the full jornada.
- Corrections to a past match trigger the same automatic affected-match recalculation flow.

User correction notices:

- Users see a visible in-app notice when points change due to a correction.
- The correction notice remains as permanent contextual information on the affected jornada and related standings/views.
- The notice can include the correction publish date when available.
- Email and push correction notifications are not required for MVP.

Internal source configuration:

- The internal stats-fetch process supports multiple sources with a fallback order.
- Source priority and fallback order are configured per league.
- If the primary source fails for a match, the system automatically tries the next source in the same run.
- One source wins per fetch run; the system does not merge stat fields across sources in MVP.
- If a fallback source succeeds, its data is accepted immediately as the winning source for that run.
- The system stores which source won for each match update so admins can see whether the data came from the primary source or a fallback source.
- Admins can disable a source temporarily without deleting it, and disabled sources are skipped during fetch runs.
- Each source has per-league configuration such as base URL, selectors, rate-limit settings, and credential-key reference.
- Sensitive credentials such as API keys are stored in environment variables, not directly in the database.
- MVP follows an API-first integration strategy.
- Web scraping is a fallback path if the selected API cannot provide the required data.
- The system should define a generic stats-provider adapter contract.
- The first concrete provider remains undecided during product-definition phase and can be selected later after provider research.

Fetch scope and stats status:

- Admins can trigger internal stats fetch for a single match, a full jornada, or all pending matches.
- Internal fetch actions are restricted to matches whose real match status is `completed`.
- "All pending matches" means completed matches whose stats still need refresh attention under the stats-status model, not scheduled or live matches.
- Match status and stats status are separate concepts.
- Match status represents the real match lifecycle.
- Stats status represents fantasy-data readiness.
- MVP stats status values include `pending`, `updated`, and `failed`.
- If a fetch run fails, stats status remains `pending` until a successful update happens.
- Even when stats status is already `updated`, admins can force a manual refresh for a completed match.

Admin stats UI behavior:

- The admin UI should not show separate visible labels for match status or stats status.
- The admin UI should focus on showing stats data when it exists.
- If stats are updated, show the stats section normally.
- If stats are not updated yet, leave the stats section blank.
- Match status remains internal logic for fetch eligibility and automation, not a primary admin UI element.
- Player stats support inline editing in the admin table.
- Each player row saves independently with a clickable save action.
- Row-level unsaved indicators are shown while a row has edits and disappear once that row is saved.
- Manual row saves do not trigger recalculation immediately.
- A match-level recalculation button recalculates only the current match.
- The recalculation button does not need a separate pending-state indicator after row saves.
- Show a simple success confirmation after recalculation finishes.
- Show recalculation failures as toast messages.

## 13. Notifications

MVP includes persistent in-app notifications.

Notification channels:

- In-app only for MVP.
- Email notifications are post-MVP.

Notification events:

- League invite received.
- Join request accepted or rejected, if that approval flow is added later.
- Points corrected after a stat correction.
- Tournament activated or opened for team creation when relevant to the user.

Notification behavior:

- Notifications have read/unread state.
- Users can mark notifications as read individually.
- Users can use a Marcar todo como leido action.
- The header shows a notification bell with unread count.
- Notifications deep-link to the relevant screen whenever possible.
- Opening the notifications panel does not automatically mark notifications as read.
- Notifications stay unread until explicit user interaction.

## 14. Language And Style

Language:

- Multilingual support.
- Spanish is the default language.

Style:

- Serious fantasy sports style.
- Clean tables, rankings, fixtures, and team management.
- Avoid overly playful or gamified MVP presentation.

## 15. Monetization

The app will monetize with Google Ads in the future.

MVP requirement:

- Reserve ad slots/placeholders in the UI.
- Do not require full Google Ads integration for MVP launch.

## 16. Success Criteria

The MVP is successful when users can:

- Register or sign in.
- Select an active tournament.
- Build a complete or incomplete fantasy team under 100M.
- Choose starters, bench, captain, vice-captain, and coach when available.
- Create, join, and manage private leagues.
- See points update after matches finish.
- Compete in private league total-points standings.
- Receive corrected standings after admin updates.
- Admins can create seed/admin users, import player prices by CSV, enter match stats manually, and recalculate points.
