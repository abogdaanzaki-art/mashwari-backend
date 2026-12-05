# Project memory

## Product intent & audience

- **Mashwari** — NestJS backend (imported from GitHub) for a service-booking marketplace: customers order services, assistants (field workers) receive assignment offers, with conversations, payments, complaints, notifications, and system-wide settings.
- Current phase: **inspection-only**. User explicitly required a full audit before any changes; no modifications, installs, or new files allowed until approval. Await user's go-ahead on the prioritized plan.

## Brand personality & voice

- N/A for a backend project; no user-facing copy concerns raised yet.

## Visual design & UX direction

- N/A — API-only project; no UI design context.

## Decisions, constraints & rationale

- **Stack to preserve:** NestJS + TypeORM + MySQL; ES modules (`"type": "module"`, `nodenext` resolution) with `.js` extensions on all intra-project imports — do not switch to CommonJS.
- No auth yet: controllers read `req.user.id` via `@Req()` and pass to services (correct pattern), but nothing populates `req.user` — most user-scoped endpoints crash today.
- DB credentials are hardcoded in `app.module.ts` (root/root) with `synchronize: true`; no `@nestjs/config`, no env vars.
- Table names inconsistent (`users` vs `UserRoles` vs `Orders` vs `assignment`); entity `Assintant` is a typo but established — do not rename casually.
- Suspicious dependency versions in package.json (`typeorm ^1.1.3`, `typescript ^6.0.2` — not real stable releases); lockfile may be holding installs together; verify with install/build before changing versions.
- Money handled in cents; soft deletes via status/`isactive` flags rather than row removal.
- `@nestjs/observe` telemetry wired with placeholder keys (`YOUR_APP_KEY`).

## Open questions & assumptions

- Broken/incomplete logic found (fix pending approval): `UsersService.findOne` never returns the user; `OrdersService.findAll` queries wrong repo; `OrdersService.findOne`/`PaymentsService.findOne` not awaited (not-found check never fires); duplicate `@Get()` path in SystemSettingController; stub CRUD in Roles/UserRole/AssistantService/Assignment/Notification/Message/Conversation/Complaint services; `UsersService.findAll` leaks password hashes.
- No role seeding exists — assistant onboarding assumes a pre-seeded `ASSISTANT` role row.
- No order-completion flow: `completedTripsCount`/`freeServicesBalance` can never update; no image-upload endpoint (images are URL columns only).
- Security gaps: zero authentication/authorization; unscoped `findAll`s (addresses, payments, notifications); user update lacks ownership check; `NotFoundException` misused for conflicts/validation.
- Assumptions to verify with user approval: actual install/build success; intended admin concept; whether audit's P0–P2 plan ordering is acceptable before starting.
- Next step agreed: user picks which part of the audit plan (P0 config stabilization, P1 auth + broken-method fixes) to start.