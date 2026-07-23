# Quinieleros Club Fantasy - Database Schema

## 1. Notes

This schema is designed for PostgreSQL and can be implemented with Prisma or another ORM.

Naming convention:

- Tables use snake_case.
- Primary keys use UUIDs.
- Monetary fantasy prices should use decimal values.
- Timestamps should use timezone-aware values.

## 2. Core Tables

### users

Stores registered users.

Columns:

- id uuid primary key
- email text unique not null
- password_hash text nullable
- display_name text not null
- avatar_url text nullable
- preferred_locale text default 'es'
- last_selected_tournament_id uuid references tournaments(id) nullable
- auth_provider text nullable
- email_verified_at timestamptz nullable
- role text default 'user'
- created_at timestamptz not null
- updated_at timestamptz not null

Roles:

- user
- admin
- super_admin

Notes:

- MVP registration requires email, password, confirm password, and display name.
- Email verification is not required for MVP; email_verified_at is reserved for future verification support.
- Display name can change anytime.
- Preferred locale can change anytime and should apply immediately in the app.
- League Owner is not a user role.
- League ownership is represented by private_leagues.owner_user_id.
- MVP seed script creates the first super_admin.
- Admin user-management screens are post-MVP.

### user_sessions

Stores active login sessions for HTTP-only cookie JWT tracking.

Columns:

- id uuid primary key
- user_id uuid references users(id)
- token_id text unique not null
- expires_at timestamptz not null
- revoked_at timestamptz nullable
- created_at timestamptz not null

Notes:

- MVP session lifetime is 7 days.
- Logout sets revoked_at or deletes the session record.

### password_reset_tokens

Reserved for post-MVP forgot-password/reset-password support.

Columns:

- id uuid primary key
- user_id uuid references users(id)
- token_hash text unique not null
- expires_at timestamptz not null
- used_at timestamptz nullable
- created_at timestamptz not null

Notes:

- Not used in the first MVP build.
- Included so the auth model has a clear path for password reset later.

### leagues

Represents real-world league families.

Columns:

- id uuid primary key
- name text not null
- slug text unique not null
- country text nullable
- is_active boolean default true
- created_at timestamptz not null
- updated_at timestamptz not null

Examples:

- Liga MX
- La Liga
- Premier League

### tournaments

Represents a specific season/tournament.

Columns:

- id uuid primary key
- league_id uuid references leagues(id)
- name text not null
- slug text not null
- status text not null
- starts_at date nullable
- ends_at date nullable
- budget numeric(8,2) default 100.00
- is_active boolean default false
- includes_playoffs boolean default true
- first_jornada_locked_at timestamptz nullable
- created_at timestamptz not null
- updated_at timestamptz not null

Status values:

- draft
- active
- completed
- archived

Constraint:

- Only one active tournament per league should be enforced with a partial unique index on league_id where is_active = true.

### clubs

Stores real-world clubs.

Columns:

- id uuid primary key
- league_id uuid references leagues(id)
- name text not null
- short_name text nullable
- slug text not null
- logo_url text nullable
- external_provider text nullable
- external_id text nullable
- is_active boolean default true
- created_at timestamptz not null
- updated_at timestamptz not null

### club_aliases

Stores alternate identifiers for clubs within a league/source context.

Columns:

- id uuid primary key
- league_id uuid references leagues(id)
- source_key text not null
- alias text not null
- club_id uuid references clubs(id)
- created_at timestamptz not null
- updated_at timestamptz not null

Unique constraint:

- league_id, source_key, alias

### players

Stores real-world players.

Columns:

- id uuid primary key
- current_club_id uuid references clubs(id)
- full_name text not null
- display_name text not null
- position text not null
- external_provider text nullable
- external_id text nullable
- is_active boolean default true
- created_at timestamptz not null
- updated_at timestamptz not null

Position values:

- GK
- DEF
- MID
- FWD

### player_aliases

Stores alternate identifiers for players within a league/source context.

Columns:

- id uuid primary key
- league_id uuid references leagues(id)
- source_key text not null
- alias text not null
- player_id uuid references players(id)
- created_at timestamptz not null
- updated_at timestamptz not null

Unique constraint:

- league_id, source_key, alias

### tournament_players

Stores tournament-specific player eligibility and fixed price.

Columns:

- id uuid primary key
- tournament_id uuid references tournaments(id)
- player_id uuid references players(id)
- club_id uuid references clubs(id)
- price numeric(8,2) not null
- position text not null
- is_available boolean default true
- created_at timestamptz not null
- updated_at timestamptz not null

Unique constraint:

- tournament_id, player_id

### coaches

Stores real-world coaches.

Columns:

- id uuid primary key
- current_club_id uuid references clubs(id)
- full_name text not null
- display_name text not null
- external_provider text nullable
- external_id text nullable
- is_active boolean default true
- created_at timestamptz not null
- updated_at timestamptz not null

### coach_aliases

Stores alternate identifiers for coaches within a league/source context.

Columns:

- id uuid primary key
- league_id uuid references leagues(id)
- source_key text not null
- alias text not null
- coach_id uuid references coaches(id)
- created_at timestamptz not null
- updated_at timestamptz not null

Unique constraint:

- league_id, source_key, alias

### tournament_coaches

Stores tournament-specific coach eligibility.

Columns:

- id uuid primary key
- tournament_id uuid references tournaments(id)
- coach_id uuid references coaches(id)
- club_id uuid references clubs(id)
- is_available boolean default true
- created_at timestamptz not null
- updated_at timestamptz not null

Unique constraint:

- tournament_id, coach_id

## 3. Fixtures And Match Data

### jornadas

Stores tournament matchweeks/rounds.

Columns:

- id uuid primary key
- tournament_id uuid references tournaments(id)
- name text not null
- round_number integer not null
- phase text not null
- lock_at timestamptz nullable
- status text not null
- created_at timestamptz not null
- updated_at timestamptz not null

Phase values:

- regular
- liguilla

Status values:

- scheduled
- locked
- in_progress
- completed
- finalized

### matches

Stores real fixtures.

Columns:

- id uuid primary key
- tournament_id uuid references tournaments(id)
- jornada_id uuid references jornadas(id)
- home_club_id uuid references clubs(id)
- away_club_id uuid references clubs(id)
- kickoff_at timestamptz not null
- status text not null
- stats_status text not null default 'pending'
- home_score integer nullable
- away_score integer nullable
- external_provider text nullable
- external_id text nullable
- venue text nullable
- created_at timestamptz not null
- updated_at timestamptz not null

Notes:

- Fixture CSV import matches existing rows by tournament + jornada + home club + away club and updates them instead of creating duplicates.
- Imported `kickoff_at` values are read in Mexico City local time and stored as UTC.
- raw_payload jsonb nullable
- created_at timestamptz not null
- updated_at timestamptz not null

### stat_ingestion_runs

Stores internal fetch executions for match stats.

Columns:

- id uuid primary key
- source_key text not null
- scope_type text not null
- scope_id uuid nullable
- status text not null
- winning_source_key text nullable
- started_at timestamptz not null
- finished_at timestamptz nullable
- created_at timestamptz not null

Notes:

- Tracks each internal fetch execution.
- `winning_source_key` records which source supplied the accepted data when the run succeeds.

### league_stat_sources

Stores per-league stats source configuration and fallback order.

Columns:

- id uuid primary key
- league_id uuid references leagues(id)
- source_key text not null
- priority integer not null
- is_enabled boolean default true
- base_url text nullable
- config_json jsonb nullable
- credential_env_key text nullable
- created_at timestamptz not null
- updated_at timestamptz not null

Unique constraints:

- league_id, source_key
- league_id, priority

Notes:

- Source order is configured per league.
- Disabled sources remain configured but are skipped during fetch runs.
- Sensitive credentials are stored outside the database and referenced through `credential_env_key`.
- These records support a generic adapter layer even before a first concrete provider is chosen.

Status values:

- scheduled
- live
- completed
- postponed
- cancelled
- abandoned

Stats status values:

- pending
- updated
- failed

UI note:

- `stats_status` is primarily for backend logic, fetch eligibility, and admin actions rather than prominent display in the main admin stats UI.
- Manual admin row edits can be saved independently before a separate match-level recalculation action is triggered.

MVP scoring behavior:

- postponed: scored later when played, attached to original jornada.
- cancelled: no points awarded.
- abandoned: no points count.

### player_match_stats

Stores normalized player stats per match.

Columns:

- id uuid primary key
- match_id uuid references matches(id)
- player_id uuid references players(id)
- club_id uuid references clubs(id)
- position text not null
- minutes_played integer default 0
- goals integer default 0
- assists integer nullable
- yellow_cards integer default 0
- red_cards integer default 0
- own_goals integer default 0
- penalties_missed integer default 0
- saves integer nullable
- penalties_saved integer nullable
- goals_conceded integer default 0
- clean_sheet boolean default false
- raw_payload jsonb nullable
- created_at timestamptz not null
- updated_at timestamptz not null

Notes:

- assists nullable means data may be unavailable.
- saves nullable means data may be unavailable.
- Scoring treats unavailable optional stats as 0.
- Internal fetch updates overwrite existing match stats for the same player and match.

Unique constraint:

- match_id, player_id

### coach_match_stats

Stores coach result per match.

Columns:

- id uuid primary key
- match_id uuid references matches(id)
- coach_id uuid references coaches(id)
- club_id uuid references clubs(id)
- result text not null
- points numeric(8,2) default 0
- created_at timestamptz not null
- updated_at timestamptz not null

Result values:

- win
- draw
- loss
- did_not_manage

Notes:

- Internal fetch updates overwrite existing coach match stats for the same match.

## 4. Fantasy Teams And Lineups

### fantasy_teams

Stores one user fantasy team per tournament.

Columns:

- id uuid primary key
- user_id uuid references users(id)
- tournament_id uuid references tournaments(id)
- name text not null
- budget numeric(8,2) default 100.00
- name_locked_at timestamptz nullable
- created_at timestamptz not null
- updated_at timestamptz not null

Unique constraint:

- user_id, tournament_id
- tournament_id, name

Notes:

- Team name is required and unique per tournament.
- Team name can change only until the first jornada locks.
- Late-joining teams after first jornada lock have name_locked_at set at creation.

### fantasy_team_players

Stores the current editable squad.

Columns:

- id uuid primary key
- fantasy_team_id uuid references fantasy_teams(id)
- tournament_player_id uuid references tournament_players(id)
- squad_position text not null
- lineup_role text nullable
- bench_order integer nullable
- created_at timestamptz not null
- updated_at timestamptz not null

Squad position values:

- GK
- DEF
- MID
- FWD

Lineup role values:

- starter
- bench
- null means selected but unassigned

Unique constraint:

- fantasy_team_id, tournament_player_id

Notes:

- Selected but unassigned players count against budget and club-limit validation.
- Selected but unassigned players do not score.
- Selected but unassigned players are omitted from lineup_snapshot_players at jornada lock.
- Complete teams cannot have unassigned players.

### fantasy_team_coaches

Stores the current editable coach selection.

Columns:

- id uuid primary key
- fantasy_team_id uuid references fantasy_teams(id)
- tournament_coach_id uuid references tournament_coaches(id)
- created_at timestamptz not null
- updated_at timestamptz not null

Unique constraint:

- fantasy_team_id

### lineup_snapshots

Stores locked team state per jornada.

Columns:

- id uuid primary key
- fantasy_team_id uuid references fantasy_teams(id)
- tournament_id uuid references tournaments(id)
- jornada_id uuid references jornadas(id)
- formation text nullable
- captain_tournament_player_id uuid references tournament_players(id) nullable
- vice_captain_tournament_player_id uuid references tournament_players(id) nullable
- tournament_coach_id uuid references tournament_coaches(id) nullable
- is_complete boolean default false
- locked_at timestamptz not null
- created_at timestamptz not null

Unique constraint:

- fantasy_team_id, jornada_id

Notes:

- Incomplete teams still receive snapshots.
- Missing players, missing captain, missing vice-captain, missing coach, and missing formation are allowed for incomplete snapshots.
- Missing spots score 0.
- Selected but unassigned players are not copied into the scoring snapshot.

### lineup_snapshot_players

Stores locked player lineup details.

Columns:

- id uuid primary key
- lineup_snapshot_id uuid references lineup_snapshots(id)
- tournament_player_id uuid references tournament_players(id)
- lineup_role text not null
- bench_order integer nullable
- multiplier numeric(4,2) default 1.00
- created_at timestamptz not null

Multiplier examples:

- Starter: 1.00
- Bench: 0.50
- Captain: 2.00, unless captain plays 0 minutes
- Vice-captain: 2.00 only if captain plays 0 minutes

## 5. Scoring Tables

### scoring_rules

Stores tournament scoring configuration.

Columns:

- id uuid primary key
- tournament_id uuid references tournaments(id)
- rules jsonb not null
- created_at timestamptz not null
- updated_at timestamptz not null

Recommended rule JSON includes:

- minutes thresholds.
- goal points by position.
- assist points.
- clean sheet points by position.
- save points.
- negative scoring.
- coach scoring.
- bench multiplier.

Notes:

- In MVP, the effective scoring rules are shared globally across tournaments even if the table structure later supports more granular scope.

### player_match_points

Stores calculated fantasy points per player per match.

Columns:

- id uuid primary key
- match_id uuid references matches(id)
- player_id uuid references players(id)
- tournament_player_id uuid references tournament_players(id)
- base_points numeric(8,2) not null
- calculation_details jsonb not null
- calculated_at timestamptz not null

Unique constraint:

- match_id, tournament_player_id

### coach_match_points

Stores calculated fantasy points per coach per match.

Columns:

- id uuid primary key
- match_id uuid references matches(id)
- coach_id uuid references coaches(id)
- tournament_coach_id uuid references tournament_coaches(id)
- points numeric(8,2) not null
- calculation_details jsonb not null
- calculated_at timestamptz not null

Unique constraint:

- match_id, tournament_coach_id

### fantasy_team_jornada_points

Stores fantasy team points per jornada.

Columns:

- id uuid primary key
- fantasy_team_id uuid references fantasy_teams(id)
- jornada_id uuid references jornadas(id)
- lineup_snapshot_id uuid references lineup_snapshots(id)
- starter_points numeric(8,2) default 0
- bench_points numeric(8,2) default 0
- coach_points numeric(8,2) default 0
- captain_bonus_points numeric(8,2) default 0
- total_points numeric(8,2) default 0
- calculated_at timestamptz not null
- published_at timestamptz nullable
- correction_version integer default 0

Unique constraint:

- fantasy_team_id, jornada_id

### fantasy_team_total_points

Stores denormalized tournament totals for private league standings and future global rankings.

Notes:

- MVP uses these totals inside private league standings.
- Post-MVP global rankings can reuse this table by querying tournament totals without filtering through private league membership.

Columns:

- id uuid primary key
- fantasy_team_id uuid references fantasy_teams(id)
- tournament_id uuid references tournaments(id)
- total_points numeric(10,2) default 0
- updated_at timestamptz not null

Unique constraint:

- fantasy_team_id, tournament_id

## 6. Private Leagues

### private_leagues

Stores user-created private leagues.

Columns:

- id uuid primary key
- tournament_id uuid references tournaments(id)
- owner_user_id uuid references users(id)
- name text not null
- invite_code text unique not null
- supports_total_points boolean default true
- supports_head_to_head boolean default true
- mode_locked_at timestamptz not null
- created_at timestamptz not null
- updated_at timestamptz not null

Notes:

- MVP uses total-points leagues only.
- `supports_head_to_head` is reserved for post-MVP expansion.
- Private league names are unique within a tournament.
- Private league member count is capped at 100 in MVP.
- Owner can delete the league only while no other members have joined.
- Private league name is immutable after creation.
- owner_user_id can change through the ownership-transfer workflow.
- Owner cannot edit points, fixtures, or match stats.

### private_league_members

Stores private league membership.

Columns:

- id uuid primary key
- private_league_id uuid references private_leagues(id)
- fantasy_team_id uuid references fantasy_teams(id) nullable
- user_id uuid references users(id)
- joined_at timestamptz not null
- first_locked_jornada_id uuid references jornadas(id) nullable
- removed_at timestamptz nullable
- left_at timestamptz nullable

Unique constraint:

- private_league_id, user_id

Notes:

- League owner can remove a member only before first_locked_jornada_id is set.
- Member can leave only before first_locked_jornada_id is set.
- Members can exist before creating a fantasy team for the tournament.
- Members without a team should appear as `Sin equipo` in league views.
- Once a fantasy team is created for the tournament, it is used automatically across all private leagues joined in that tournament.
- Member-list ordering should place members with teams before `Sin equipo` members.
- Among `Sin equipo` members, ordering uses joined_at ascending.
- In total-points standings, members with teams sort ahead of `Sin equipo` members when points are tied at 0.
- For members with teams tied on points, ordering uses fantasy team name ascending.

### h2h_fixtures

Stores generated head-to-head matchups.

Notes:

- Post-MVP only. Not used in MVP.

Columns:

- id uuid primary key
- private_league_id uuid references private_leagues(id)
- jornada_id uuid references jornadas(id)
- home_fantasy_team_id uuid references fantasy_teams(id) nullable
- away_fantasy_team_id uuid references fantasy_teams(id) nullable
- is_bye boolean default false
- generated_at timestamptz not null
- locked_at timestamptz nullable

### h2h_results

Stores head-to-head results.

Notes:

- Post-MVP only. Not used in MVP.

Columns:

- id uuid primary key
- h2h_fixture_id uuid references h2h_fixtures(id)
- home_points numeric(8,2) nullable
- away_points numeric(8,2) nullable
- home_result_points integer default 0
- away_result_points integer default 0
- point_difference numeric(8,2) default 0
- status text not null
- calculated_at timestamptz nullable

Status values:

- pending
- calculated
- corrected

### private_league_h2h_standings

Stores denormalized H2H standings.

Notes:

- Post-MVP only. Not used in MVP.

Columns:

- id uuid primary key
- private_league_id uuid references private_leagues(id)
- fantasy_team_id uuid references fantasy_teams(id)
- h2h_points integer default 0
- wins integer default 0
- draws integer default 0
- losses integer default 0
- fantasy_points numeric(10,2) default 0
- point_difference numeric(10,2) default 0
- updated_at timestamptz not null

Unique constraint:

- private_league_id, fantasy_team_id

## 7. Audit And Corrections

### admin_audit_logs

Stores admin actions.

Columns:

- id uuid primary key
- admin_user_id uuid references users(id)
- action text not null
- entity_type text not null
- entity_id uuid nullable
- before_value jsonb nullable
- after_value jsonb nullable
- reason text nullable
- created_at timestamptz not null

### scoring_corrections

Tracks scoring correction batches.

Columns:

- id uuid primary key
- tournament_id uuid references tournaments(id)
- jornada_id uuid references jornadas(id) nullable
- match_id uuid references matches(id) nullable
- admin_user_id uuid references users(id)
- reason text not null
- status text not null
- started_at timestamptz not null
- completed_at timestamptz nullable

Status values:

- pending
- processing
- completed
- failed

### user_notifications

Stores notices such as scoring corrections.

Columns:

- id uuid primary key
- user_id uuid references users(id)
- type text not null
- title text not null
- body text not null
- link_path text nullable
- payload jsonb nullable
- read_at timestamptz nullable
- created_at timestamptz not null

Notes:

- Used for MVP persistent in-app notifications.
- Deep-link targets can be stored in `link_path` and/or `payload`.
- Email and push delivery are post-MVP.

## 8. Ad Placeholders

### ad_slots

Stores reserved ad slot configuration.

Columns:

- id uuid primary key
- key text unique not null
- page text not null
- placement text not null
- is_active boolean default true
- created_at timestamptz not null
- updated_at timestamptz not null

Examples:

- dashboard_sidebar
- standings_inline
- team_builder_footer

## 9. Recommended Indexes

Recommended indexes:

- tournaments(league_id, is_active)
- user_sessions(user_id)
- user_sessions(token_id)
- password_reset_tokens(user_id)
- password_reset_tokens(token_hash)
- clubs(league_id)
- tournament_players(tournament_id, club_id)
- tournament_players(tournament_id, position)
- matches(jornada_id)
- matches(tournament_id, kickoff_at)
- player_match_stats(match_id)
- fantasy_teams(user_id, tournament_id)
- lineup_snapshots(jornada_id)
- fantasy_team_jornada_points(jornada_id)
- fantasy_team_total_points(tournament_id, total_points desc)
- private_league_members(private_league_id)
- h2h_fixtures(private_league_id, jornada_id)
- private_league_h2h_standings(private_league_id, h2h_points desc)
- admin_audit_logs(entity_type, entity_id)

## 10. Validation Rules

Fantasy team validation:

- Complete team target is exactly 15 players: 2 GK, 5 DEF, 5 MID, 3 FWD.
- Incomplete teams are allowed.
- Coach is optional for incomplete teams.
- Total player price <= 100M.
- Maximum 3 players from the same club.
- Coach does not count toward budget or club player limit.

Lineup validation:

- Complete lineup target is exactly 11 starters and 4 bench players.
- Incomplete lineups are allowed.
- Selected starters score 100%.
- Selected bench players score 50%.
- Missing spots score 0.
- Formation is required only for complete teams.
- Captain must be a starter when selected.
- Vice-captain must be a starter when selected.
- Captain and vice-captain must be different players when both are selected.
- If no valid captain is selected, no captain bonus applies.

Lock validation:

- No changes to locked jornada snapshots.
- Current editable squad can change after lock for the next jornada only.
- First jornada lock fixes team names for the tournament.
