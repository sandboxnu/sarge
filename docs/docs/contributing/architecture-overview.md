---
sidebar_position: 2
---

# Architecture Overview

Sarge (System for Automated Recruitment, Grading, and Evaluation) is a self-hostable technical-hiring platform for running and grading candidate assessments. It's built as a Next.js (App Router) + TypeScript application, backed by Postgres via Prisma ORM, with authentication handled by better-auth and transactional email sent through AWS SES. It ships as Docker images and can also be deployed on your own infrastructure via an install script.

## Repo layout

- **`src/app`** — Next.js App Router entry point.
    - **`(web)`** — the user-facing site, split into route groups:
        - `(auth)` — sign-in, sign-up, password reset, email verification, invitation acceptance
        - `(oa)` — the candidate-facing online assessment flow
        - `admin` — admin-only pages
        - `crm` — the recruiter/organization workspace: dashboard, positions, assessment templates, task templates, reviewing, settings, profile
    - **`api`** — route handlers for applications, assessments, assessment templates, auth, feedback, invitations, judge, oa (online assessment), organizations, positions, runner, tags, task templates, tasks, tokens, uploads, users, and the WebSocket endpoint (`ws`).
- **`src/lib`** — shared application code:
    - `services` — domain/business logic (e.g. `application.service.ts`, `assessment.service.ts`, `position.service.ts`, `email.service.ts`, `organization.service.ts`), called from API routes/server code rather than talking to Prisma directly from routes.
    - `components` — React components, organized by area: `assessment-flow`, `auth`, `core`, `dashboard`, `modal`, `reviewing`, `settings`, `templates`, `ui`.
    - `hooks` — shared React hooks.
    - `types` — shared TypeScript types.
    - `templates` — content templates (e.g. email templates).
    - `auth`, `api`, `connectors`, `schemas`, `utils`, `config.ts`, `prisma.ts` — auth configuration, API helpers, external connectors, validation schemas, utility functions, and the shared Prisma client instance.
- **`prisma/`** — contains `schema.prisma`, the single source of truth for Sarge's data model (organizations, positions, assessments, tasks, users, etc.). See the Terminology page linked below for an explanation of these domain concepts rather than the raw schema.
- **`docs/`** — this Docusaurus documentation site (user guide and contributing docs).

## WebSocket caveat

Sarge exposes a WebSocket route at `/api/ws` (used for live assessment features). This route only works when the app is run via the Vercel CLI's `vc dev` rather than plain `next dev`, so local development should use `vc dev` as described in the root `README.md`. Note also that port 3000 must be free — if it isn't, `vc dev` will pick a different port and sign-in will fail with an "Invalid origin" error.

## Where to learn the data model

Domain terminology (organizations, positions, assessments, tasks, etc.) and how they relate is documented in the User Guide's [Terminology](/user-guide/terminology) page, rather than repeated here.
