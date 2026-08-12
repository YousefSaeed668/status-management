# Status Management

A small full-stack status dashboard built as an npm workspaces monorepo:

- `apps/web` — Next.js 16 frontend with JWT cookie login and protected routes.
- `apps/api` — Express API that manages status changes and streams live updates with Server-Sent Events (SSE).

The backend keeps all status state in memory. It starts at `pending` and changes every minute through `pending → accepted → blocked → pending`. A logged-in user can pause and resume the cycle from the dashboard. Restarting the API resets the status to `pending` and resumes automatic changes.

## Prerequisites

- A recent Node.js LTS release (Node.js 20 or newer)
- npm

## Run locally

1. Install dependencies from the repository root:

   ```bash
   npm install
   ```

2. Create `apps/web/.env.local`:

   ```env
   JWT_SECRET=replace-with-a-long-random-shared-secret
   DEMO_EMAIL=demo@example.com
   DEMO_PASSWORD=your-demo-password
   NEXT_PUBLIC_API_URL=http://localhost:4000
   ```

3. Create `apps/api/.env`:

   ```env
   JWT_SECRET=replace-with-the-exact-same-secret-as-the-web-app
   PORT=4000
   WEB_ORIGIN=http://localhost:3000
   ```

   `JWT_SECRET` must be identical in both files: the web app signs the login token and the API verifies it.

4. Start both apps from the repository root:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000/login](http://localhost:3000/login), then sign in with the `DEMO_EMAIL` and `DEMO_PASSWORD` values you configured.

On Windows PowerShell systems that block `npm.ps1`, use `npm.cmd` in place of `npm` (for example, `npm.cmd run dev`).

## Available commands

Run these from the repository root:

```bash
npm run dev                  # Start web and API together
npm run dev:web              # Start only Next.js on port 3000
npm run dev:api              # Start only Express on port 4000
npm run build                # Build all workspaces
npm run lint --workspace=web # Lint the frontend
```

## Authentication and routing

Successful login creates an HTTP-only JWT cookie valid for eight hours.

- Unauthenticated users visiting `/dashboard` are redirected to `/login`.
- Authenticated users visiting `/login` are redirected to `/dashboard`.
- Logging out clears the cookie and returns the user to `/login`.

## API

All routes except the health check require the login cookie.

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/status` | Current status snapshot |
| `POST` | `/status/pause` | Pause automatic status changes |
| `POST` | `/status/resume` | Resume automatic status changes |
| `GET` | `/status/events` | SSE stream of status snapshots |

The SSE stream immediately sends the current state to a newly connected client, then sends updates after every transition and whenever the status is paused or resumed.
