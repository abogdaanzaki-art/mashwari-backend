# Project memory

## Product intent & audience

- NestJS REST API for a service-marketplace-style app: users browse a services catalog, then authenticate to manage orders, addresses, payments, assignments, conversations, messages, notifications, complaints, and assistant onboarding.
- Consumers read `req.user.id` across controllers — per-user data scoping matters throughout.

## Brand personality & voice

- No explicit brand/voice signals yet; assistant tone in responses is technical, structured, and ends with a clear next-step question.

## Visual design & UX direction

- Backend-only (NestJS); no UI concerns apply. API-facing UX patterns so far:
  - Consistent auth error semantics: 401 for missing/invalid tokens.
  - Safe profile serialization: never return password hashes in login/user responses.

## Decisions, constraints & rationale

- JWT auth implemented: `POST /auth/login` returns access token (7-day expiry) + safe user profile; bcrypt password verification; email matched case-insensitively; deactivated accounts blocked at login.
- Global auth guard secures all routes; public routes: `POST /users` (registration), `GET /services`, `GET /services/:id`, and login itself — allows browsing catalog pre-auth.
- JWT payload carries user roles (from existing role tables), anticipating role-based admin guards.
- Token validation re-checks user existence/active status per request so deleted/deactivated users are cut off immediately.
- DB credentials (MySQL) + `JWT_SECRET` moved to `.env` (`DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`) after a hardcoded-localhost `ECONNREFUSED 127.0.0.1:3306` crash — env-based config enables pointing at a reachable host without code changes.
- Framework: NestJS. Bolt project includes a Supabase (Postgres) DB, but app currently targets MySQL — a migration was offered but not decided.

## Open questions & assumptions

- Unresolved: migrate to Bolt's built-in Supabase (Postgres) vs. keep external MySQL? (App won't start until a reachable DB is configured either way.)
- Pending fix: `GET /users/:id` never returns the user (bug flagged in earlier audit, unchanged by auth work).
- Pending: role-based admin guards (roles already embedded in token payload).
- Assumption: 7-day token expiry is acceptable; no refresh-token flow yet.