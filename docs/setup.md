# Setup Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn
- Git

### API Keys

| Key | Required | Where to get it |
|---|---|---|
| Steam API Key | Yes | https://steamcommunity.com/dev/apikey |

---

## Database Setup

**Linux:**
```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**macOS:**
```bash
brew services start postgresql@14
```

**Create the database:**
```bash
psql -U postgres
CREATE DATABASE gamevault;
\q
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
FRONTEND_URL=http://localhost:5173

DATABASE_URL="postgresql://postgres:your_password@localhost:5432/gamevault"

STEAM_API_KEY=your_steam_api_key_here
BACKEND_URL=http://localhost:3001

JWT_SECRET=your_jwt_secret_here
```

`BACKEND_URL` is the origin Steam redirects back to after login. It must match
the deployed origin exactly, or the OpenID round-trip fails.

Generate a JWT secret:
```bash
openssl rand -hex 32
```

Run migrations and start:
```bash
npx prisma migrate dev
npx prisma generate
npm run dev
```

Verify: http://localhost:3001/health

---

## Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3001
```

Start:
```bash
npm run dev
```

Open: http://localhost:5173

---

## Nightly Sync

Play sessions are recorded per IST day by a nightly job that credits everything played since the last run to the day that just ended. It has to run at midnight IST: a run hours late credits the new day's early play to the day before.

Set `CRON_SECRET` (any long random string) in the backend environment, and add repository secrets `APP_URL` and `CRON_SECRET` for the GitHub workflow `.github/workflows/daily-sync.yml`.

GitHub starts scheduled workflows hours late (1–20 hours in practice), so the workflow is triggered hourly from 11:47 to 23:47 IST. A run that starts within about 5 hours of midnight waits, starts pinging `/health` at 23:50 to wake a sleeping instance (Render can answer 429 or 503 until it is up, so both requests are retried with growing pauses), and calls `POST /api/cron/daily-sync` at 00:00 IST. Any other run stops if a scheduled run has already succeeded since midnight, and otherwise syncs straight away as a backup. Each user's closed day is recorded, so every call after the first for a day skips them; the response reports `synced`, `skipped` and `failed` counts. Starting the workflow by hand (Run workflow) passes `?now=1`, which updates everyone immediately without closing the day. A `concurrency` group keeps a single run waiting at a time, and Actions minutes are free on a public repository.

For a scheduler that is on time to the minute, an external one such as [cron-job.org](https://cron-job.org) can call the same endpoint at 00:00 Asia/Kolkata with header `x-cron-secret: <CRON_SECRET>`, plus a `GET /health` at 23:50 (it gives up on a request after 30 seconds, which a cold start can exceed). The GitHub workflow then only acts as a backup.

---

## Common Prism Launcher Paths

| OS | Path |
|---|---|
| Linux | `~/.local/share/PrismLauncher/instances` |
| Linux (Flatpak) | `~/.var/app/org.prismlauncher.PrismLauncher/data/PrismLauncher/instances` |
| Windows | `%APPDATA%\PrismLauncher\instances` |
| macOS | `~/Library/Application Support/PrismLauncher/instances` |