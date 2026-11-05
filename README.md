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

- `apps/api` owns all business API endpoints and Better Auth route handling.
- `packages/database` owns the Prisma schema and DB access client.
- `apps/web` owns feature-sliced frontend architecture and editor UX.
- `Orval` reads `apps/api/openapi.yaml` and generates React Query hooks into the frontend.

## 3) Backend (Hono)

### Main files

- `apps/api/src/index.ts` - app bootstrap, CORS setup, route mounting.
- `apps/api/src/routes/projects.ts` - CRUD endpoints for projects.
- `apps/api/src/middleware/auth.ts` - Better Auth session middleware.
- `apps/api/src/lib/auth.ts` - Better Auth server configuration.
- `apps/api/openapi.yaml` - OpenAPI source of truth for Orval generation.

### API endpoints

- `GET /health`
- `GET|POST /api/auth/*` (Better Auth endpoints)
- `GET /api/projects` (Better Auth session required)
- `POST /api/projects` (Better Auth session required)
- `GET /api/projects/:projectId` (Better Auth session required)
- `PUT /api/projects/:projectId` (Better Auth session required)
- `DELETE /api/projects/:projectId` (Better Auth session required)
- `PATCH /api/projects/:projectId/publish` (Better Auth session required)
- `GET /api/projects/:projectId/feedback` (Better Auth session required)
- `GET /api/public/projects/:projectId`
- `POST /api/public/projects/:projectId/feedback`

### Authentication design

- Auth is email/password through Better Auth.
- Better Auth owns session cookies and credential account storage, using the existing bcrypt password hash format.
- Frontend uses the Better Auth React client and sends API requests with credentials.

## 4) Database (PostgreSQL + Prisma)

### Schema

Defined in `packages/database/prisma/schema.prisma`.

Models:

- `User`
  - `id`, `email`, `displayName`, Better Auth user fields, timestamps
  - one-to-many relations to `Project`, `Session`, and `Account`
- `Session`, `Account`, `Verification`
  - Better Auth persistence models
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

- typed React Query hooks (`useGetProjects`, `useCreateProject`, `useUpdateProject`, etc.)
- typed request/response models based on OpenAPI

## 6) Frontend (Next.js + FSD + Craft.js)

### Feature-Sliced Design layers in `apps/web/src`

Layers may only import from layers below them, and slices on the same layer
never import each other. Every slice exposes a public API through its
`index.ts`; import from `@/<layer>/<slice>`, never from files inside a slice.

- `app/` - global providers (i18n, React Query, toasts)
- `pages/` - route-level compositions
  - `projects/` dashboard (`/`)
  - `project-editor/` visual editor (`/projects/:id`)
  - `project-feedback/` form submissions dashboard (`/projects/:id/feedback`)
  - `public-preview/` published page (`/preview/:id`)
- `widgets/`
  - `app-header/` logo, page actions, sign out
  - `projects-table/` searchable, sortable, paginated project list
  - `page-editor/` Craft.js editor workspace: canvas, toolbox, logic surface
  - `published-page/` renders saved page content for visitors
  - `feedback-dashboard/` submission stats, charts and table
- `features/`
  - `auth/` sign in/up form, `AuthGuard`, sign out
  - `project-create/`, `project-edit/`, `project-delete/`, `project-save/`, `project-publish/`
  - `block-insert/`, `block-style/`, `block-actions/` (context menu), `logic-designer/`
- `entities/`
  - `session/` current user
  - `project/` content model and normalization, project queries
  - `block/` page blocks (Craft.js nodes), responsive styles, viewports
  - `feedback/` feedback queries and statistics
- `shared/`
  - `api/` generated Orval client, HTTP mutator, Better Auth client, UploadThing router
  - `config/` env and route paths
  - `i18n/` locales, translations, provider
  - `lib/`, `ui/` generic helpers and components

The root `apps/web/app/` folder holds only Next.js routing files. The root
`apps/web/pages/` folder is an intentionally empty stub so Next.js does not
mistake `src/pages` for Pages Router routes.

### App entry points

- `apps/web/app/layout.tsx` - mounts `AppProviders`
- `apps/web/app/page.tsx` - mounts the projects page

### Craft.js usage

Key files:

- `apps/web/src/entities/block/ui/blocks.tsx`
- `apps/web/src/widgets/page-editor/ui/editor-canvas.tsx`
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
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL` (default `http://localhost:3001`)
- `WEB_ORIGIN` (default `http://localhost:3000`)
- `API_PORT` (optional, default `3001`)

### Frontend (`apps/web/.env.local`)

Copy from `apps/web/.env.example`:

- `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`)

## 9) Local Development

Install dependencies:

```bash
pnpm install
```

Start PostgreSQL in Docker:

```bash
pnpm db:up
```

The container uses the same connection string as `apps/api/.env.example`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/seecraft?schema=public"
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
