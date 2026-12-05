# Project memory

## Product intent & audience

- **Mashwari Backend**: NestJS REST API for a service-marketplace app. Users browse a services catalog; authenticated users manage orders, addresses, payments, assignments, conversations, messages, notifications, complaints, and assistant onboarding. Controllers read `req.user.id` for per-user data scoping.
- Role model: CUSTOMER, ASSISTANT, ADMIN (system roles); roles initializer seeds them.

## Brand personality & voice

- No explicit brand/voice signals. Assistant responses are technical and structured, ending with a clear next-step question. Final reports list files, rationale, and honest test/build status (never claim success without running).

## Visual design & UX direction

- Backend-only; UI N/A. API-facing UX patterns:
  - 401 for missing/invalid tokens; 403 for role violations; 404 for missing resources; 409 for conflicts (duplicate role names, duplicate assignments, deleting assigned roles).
  - Never return password hashes in login/user responses.
  - Controllers never expose entities directly as request bodies; DTOs validate IDs and role names and reject unnecessary fields.

## Decisions, constraints & rationale

- **Auth is frozen and verified** — do not modify AuthService/AuthController/AuthModule, JwtAuthGuard, RolesGuard, `@Roles`/`@Public` decorators, roles initializer, or registration/login logic. JWT: 7-day expiry, bcrypt, case-insensitive email login, deactivated accounts blocked; token payload carries roles; per-request re-check of user existence/active status.
- Global auth guard; public routes: `POST /users`, `GET /services`, `GET /services/:id`, login.
- Registration auto-assigns CUSTOMER role; ASSISTANT onboarding/approval workflow exists and must be preserved.
- **Phase completed**: RolesService and UserRoleService real implementations (no more placeholders):
  - RolesService: uppercase/trim role names, 409 duplicates, block rename/delete of system roles, 409 on delete of role held by users, 404 on missing.
  - UserRoleService: composite user+role key; 403 self-grant/self-revoke; 404 missing user/role; 409 duplicate assignment; 409 when revoking last ADMIN from last active administrator; transactions for multi-step operations.
  - AssistantServiceController: all routes ADMIN-only (unused routes removed/disabled rather than left exposed).
  - Admin enforcement via existing `@Roles('ADMIN')` + global RolesGuard; requester ID always from `req.user.id`, never from client body.
- DB credentials (MySQL) via `.env` (`DB_HOST/PORT/USERNAME/PASSWORD/NAME`, `JWT_SECRET`) — never print secrets or modify `.env`. Bolt project ships a Supabase (Postgres) DB but app targets MySQL; migration proposed, undecided.

## Open questions & assumptions

- Unresolved: migrate to Bolt's Supabase (Postgres) vs. keep external MySQL (app won't boot until a reachable DB is configured).
- Pending fix: `GET /users/:id` never returns the user.
- Pending: 29 scaffold spec files still fail; order/payment admin listings; transaction wrapping for order updates and assignment acceptance.
- Leftover `scripts-gen-specs.mjs` is unreferenced — safe to delete on request.
- Assumption: 7-day token expiry acceptable; no refresh-token flow yet.
- Assumption: no DB schema change was needed for the roles phase; entity relationships preserved.