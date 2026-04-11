# TaskFlow

A task management system where teams can create projects, add tasks, assign work, and track progress. Built with Go, React, PostgreSQL, and Docker.

**Tech Stack:** Go (chi, pgx) | React 18 + TypeScript (Vite, shadcn/ui, TanStack Query) | PostgreSQL 16 | Docker Compose

---

## Architecture Decisions

### Backend: Flat Layered Structure

```
handlers/ → store/ → models/
```

I chose a flat layered architecture over clean architecture or domain-driven design. For this scope — 10 endpoints, 3 entities — full clean architecture with repository interfaces and use-case layers would be premature abstraction. The current structure keeps HTTP handling, data access, and types cleanly separated without the indirection overhead.

**Why chi over gin?** Chi routers are `net/http` compatible — middleware and handlers use standard `http.Handler` / `http.HandlerFunc`. Gin's custom `*gin.Context` locks you into its ecosystem. Chi also provides clean route grouping for mounting auth middleware on protected routes only.

**Why pgx direct over sqlx or GORM?** `pgx/v5` natively handles UUID types, has `pgxpool` for connection pooling, and scans rows cleanly without struct tags. An ORM would obscure the SQL, making it harder to reason about the queries during a code review call.

**Why golang-migrate with embedded SQL?** Migrations are embedded into the binary via `//go:embed`, so the API container runs migrations automatically on start — no sidecar container or entrypoint script needed. This means `docker compose up` truly works with zero manual steps.

### Frontend: TanStack Query + Context

Server state (projects, tasks) is managed by TanStack Query — it handles caching, background refetching, and optimistic updates. Auth state (token + user) lives in a React Context backed by localStorage. This avoids Redux entirely, which would be overkill for this scope.

**Optimistic updates** are implemented for task status changes: the UI updates immediately on click, rolls back on error, and revalidates on settle. This is explicitly called out in the spec and provides a noticeably snappier UX.

**shadcn/ui** was chosen over MUI or Chakra because it generates actual component source files — no runtime CSS-in-JS overhead, full control over styling, and Tailwind-native.

### Tradeoffs Made Intentionally

- **No repository interfaces** — the `Store` struct is used directly. I'd add a `Storer` interface for unit testing with mocks in a production setting.
- **No refresh tokens** — the JWT has a 24-hour expiry with no refresh flow. Adequate for a demo, insufficient for production.
- **Build-time API URL** — `VITE_API_URL` is baked into the frontend at Docker build time. A production setup would inject it at runtime via a shell script in the nginx container.
- **No rate limiting** — would add middleware-level rate limiting (e.g., `chi/middleware/Throttle`) for production.

---

## Running Locally

**Prerequisites:** Docker and Docker Compose (that's it).

```bash
git clone https://github.com/your-name/taskflow
cd taskflow
cp .env.example .env
docker compose up --build
```

Wait for all three services to become healthy (about 30 seconds on first run), then:

- **Frontend:** http://localhost:3000
- **API:** http://localhost:8080
- **Health check:** http://localhost:8080/health

To stop: `docker compose down` (add `-v` to also remove the database volume).

---

## Running Migrations

Migrations run **automatically** when the API container starts. No manual steps needed.

If you need to run them manually:
```bash
docker compose exec api /server  # Migrations run on startup
```

To reset the database completely:
```bash
docker compose down -v
docker compose up --build
```

---

## Test Credentials

The seed migration creates a test user you can log in with immediately:

```
Email:    test@example.com
Password: password123
```

This user owns one project ("Website Redesign") with 3 tasks in different statuses.

---

## API Reference

All endpoints return `Content-Type: application/json`. Protected endpoints require `Authorization: Bearer <token>`.

### Authentication

| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| POST | `/auth/register` | `{ "name", "email", "password" }` | `201` `{ "token", "user" }` |
| POST | `/auth/login` | `{ "email", "password" }` | `200` `{ "token", "user" }` |

### Projects (requires auth)

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/projects` | List projects user owns or has tasks in | `200` `{ "projects": [...] }` |
| POST | `/projects` | Create project | `201` `{ project }` |
| GET | `/projects/:id` | Get project with tasks | `200` `{ project, "tasks": [...] }` |
| PATCH | `/projects/:id` | Update name/description (owner only) | `200` `{ project }` |
| DELETE | `/projects/:id` | Delete project + tasks (owner only) | `204` |

### Tasks (requires auth)

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/projects/:id/tasks` | List tasks. Filters: `?status=`, `?assignee=`, `?page=`, `?limit=` | `200` `{ "tasks", "total", "page", "limit" }` |
| POST | `/projects/:id/tasks` | Create task | `201` `{ task }` |
| PATCH | `/tasks/:id` | Update task (all fields optional) | `200` `{ task }` |
| DELETE | `/tasks/:id` | Delete (project owner or task creator) | `204` |

### Bonus

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/projects/:id/stats` | Task counts by status and assignee |

### Error Responses

```json
// 400 Validation
{ "error": "validation failed", "fields": { "email": "is required" } }

// 401 Unauthenticated
{ "error": "missing authorization header" }

// 403 Forbidden
{ "error": "forbidden" }

// 404 Not Found
{ "error": "not found" }
```

---

## What You'd Do With More Time

1. **Refresh tokens** — short-lived access tokens (15 min) with a secure HTTP-only refresh cookie. The current 24-hour JWT is a known compromise.

2. **Integration tests** — test auth flow and task CRUD against a real Postgres container using `testcontainers-go`. I'd cover at least: registration with duplicate email, JWT expiry, unauthorized project deletion, and task filter combinations.

3. **WebSocket real-time updates** — push task changes to all viewers of a project so the board stays in sync without polling. Chi works well with `gorilla/websocket` for upgrade handling.

4. **Drag-and-drop Kanban board** — `@dnd-kit/core` for reordering tasks between status columns. The optimistic update pattern already in place would make this straightforward.

5. **Proper error monitoring** — structured error responses with correlation IDs, Sentry integration on both frontend and backend, and the `slog` handler shipping to a centralized log store.

6. **Input sanitization** — while Go's `json.Unmarshal` prevents most injection vectors, I'd add explicit HTML sanitization on user-provided strings (task descriptions) to prevent stored XSS.

7. **E2E tests with Playwright** — cover the critical path: register → create project → add task → change status → delete. Run in CI against the Docker Compose stack.

8. **Role-based access** — the current model only distinguishes project owners from non-owners. A production system would need explicit member/admin/viewer roles with invitation flows.
