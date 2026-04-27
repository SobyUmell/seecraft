# SeeCraft Monorepo

SeeCraft is a full-stack visual page builder built with:

- `Next.js` (frontend)
- `Hono` (backend API)
- `Craft.js` (WYSIWYG editor core)
- `PostgreSQL + Prisma` (persistence)
- `Orval + TanStack Query` (typed API hooks generation)

The repository uses a Turbo + pnpm workspace setup.

## 1) Monorepo Structure

```
apps/
  api/                  # Hono backend
  web/                  # Next.js frontend
packages/
  database/             # Prisma schema, migrations, client package
  ui/                   # Shared shadcn-style UI components
  eslint-config/
  typescript-config/
```

## 2) Stack Responsibilities

- `apps/api` owns all business API endpoints and auth token issuance.
- `packages/database` owns the Prisma schema and DB access client.
- `apps/web` owns feature-sliced frontend architecture and editor UX.
- `Orval` reads `apps/api/openapi.yaml` and generates React Query hooks into the frontend.

## 3) Backend (Hono)

### Main files

- `apps/api/src/index.ts` - app bootstrap, CORS setup, route mounting.
- `apps/api/src/routes/auth.ts` - register, login, current user endpoints.
- `apps/api/src/routes/projects.ts` - CRUD endpoints for projects.
- `apps/api/src/middleware/auth.ts` - Bearer token validation middleware.
- `apps/api/src/lib/auth.ts` - JWT creation/verification via `jose`.
- `apps/api/openapi.yaml` - OpenAPI source of truth for Orval generation.

### API endpoints

- `GET /health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token required)
- `GET /api/projects` (Bearer token required)
- `POST /api/projects` (Bearer token required)
- `GET /api/projects/:projectId` (Bearer token required)
- `PUT /api/projects/:projectId` (Bearer token required)

### Authentication design

- Auth is email/password using `bcryptjs` password hashes.
- API issues signed JWT access tokens (`HS256`, 7 days).
- Frontend stores token in localStorage and sends it in `Authorization: Bearer <token>`.

## 4) Database (PostgreSQL + Prisma)

### Schema

Defined in `packages/database/prisma/schema.prisma`.

Models:

- `User`
  - `id`, `email`, `passwordHash`, `displayName`, timestamps
  - one-to-many relation to `Project`
- `Project`
  - `id`, `ownerId`, `title`, `description`, `isPublished`, `content (Json)`, timestamps

`content` stores the serialized Craft.js node tree.

### Key files

- `packages/database/src/client.ts` - singleton Prisma client
- `packages/database/src/index.ts` - package exports
- `packages/database/prisma/migrations/20260412105210_init/migration.sql` - initial SQL

## 5) Orval Integration (Backend -> Frontend)

### Source and output

- Source OpenAPI spec: `apps/api/openapi.yaml`
- Orval config (backend-owned): `apps/api/orval.config.ts`
- Generated hooks output: `apps/web/src/shared/api/generated/seecraft.ts`
- Generated models output: `apps/web/src/shared/api/generated/model/*`

### Generate command

From repo root:

```bash
pnpm --filter api api:generate
```

What this gives:

- typed React Query hooks (`useLogin`, `useRegister`, `useGetProjects`, `useCreateProject`, `useUpdateProject`, etc.)
- typed request/response models based on OpenAPI

## 6) Frontend (Next.js + FSD + Craft.js)

### FSD-oriented folders in `apps/web/src`

- `shared/`
  - `api/` generated API client + custom HTTP mutator
  - `config/` runtime env config
  - `lib/` token storage helper
- `entities/`
  - `session/` user session model hook
  - `project/` default editor state model
- `features/`
  - `auth/` login/register UI and logic
- `widgets/`
  - `editor/` editor shell, toolbox, canvas, projects sidebar
- `fsd-pages/`
  - page-level composition (`EditorPage`)

### App entry points

- `apps/web/app/layout.tsx` - Theme + React Query providers
- `apps/web/app/page.tsx` - mounts editor page

### Craft.js usage

Key files:

- `apps/web/src/widgets/editor/ui/craft-nodes.tsx`
- `apps/web/src/widgets/editor/ui/editor-canvas.tsx`
- `apps/web/src/entities/project/model/default-content.ts`

Implemented editor behavior:

- `Editor` + `Frame` + custom resolver components
- Draggable creation from toolbox (`connectors.create`)
- Node dragging and selection (`connect`, `drag`, `useNode`)
- Serialization on save (`query.serialize()`)
- Deserialization on load (`actions.deserialize(...)`)

## 7) Shared UI Package

`packages/ui` contains reusable components consumed by frontend and editor nodes.

Added/used components:

- `button.tsx`
- `card.tsx`
- `input.tsx`
- `textarea.tsx`

## 8) Environment Variables

### Backend (`apps/api/.env`)

Copy from `apps/api/.env.example`:

- `DATABASE_URL`
- `JWT_SECRET`
- `API_PORT` (optional, default `3001`)

### Frontend (`apps/web/.env.local`)

Copy from `apps/web/.env.example`:

- `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`)

## 9) Local Development

Install dependencies:

```bash
pnpm install
```

Generate Prisma client:

```bash
pnpm --filter @repo/db db:generate
```

Generate API hooks:

```bash
pnpm --filter api api:generate
```

Run all dev servers:

```bash
pnpm dev
```

Useful checks:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## 10) Data Flow: Save Project

1. User edits components in Craft.js canvas.
2. User clicks Save.
3. Frontend serializes editor tree to JSON.
4. Frontend calls generated Orval mutation hook (`useUpdateProject`).
5. Hono validates auth token and payload.
6. Prisma updates `Project.content` in PostgreSQL.
7. Frontend invalidates and refetches project queries.

## 11) Why this architecture scales

- FSD keeps UI growth manageable by separating entities/features/widgets/pages.
- OpenAPI + Orval keeps backend/frontend contracts typed and synchronized.
- Craft.js JSON serialization cleanly maps visual state to DB storage.
- Prisma keeps DB access type-safe and maintainable.
- Turbo workspace keeps tooling and package boundaries clean for larger teams.
