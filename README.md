# Devin Event-Driven Automation

An event-driven automation platform that programmatically triggers [Devin](https://devin.ai) sessions from GitHub issues and provides real-time observability through a Vue.js dashboard.

**Built for:** VP of Engineering + senior ICs evaluating autonomous coding agents

---

## Architecture

```
┌─────────────────┐     label: devin      ┌──────────────────┐
│  GitHub Issue   │ ────────────────────► │  Express API     │
└─────────────────┘                       │  (Event Sourced) │
                                          └────────┬─────────┘
                                                   │
                          ┌────────────────────────┼────────────────────────┐
                          │                        │                        │
                          ▼                        ▼                        ▼
                   ┌─────────────┐        ┌──────────────┐         ┌─────────────┐
                   │  SQLite DB  │        │  Devin API   │         │  GitHub API │
                   │ Tasks +     │        │  v3          │         │  Comments   │
                   │ Audit Logs  │        │  Sessions    │         │             │
                   └─────────────┘        └──────────────┘         └─────────────┘
                                                   │                        │
                                                   └────────────────────────┘
                                                                    │
                                                                    ▼
                                                           ┌──────────────┐
                                                           │ Vue Dashboard│
                                                           │ KPIs + Chat  │
                                                           └──────────────┘
```

### Why Event Sourcing?

When an autonomous AI agent writes code, engineering leaders need an immutable audit trail. Our append-only `audit_logs` table is the single source of truth — the `tasks` table is simply a derived read-model. This guarantees forensic traceability of every decision the system makes.

---

## Quick Start (Simulation Mode — No Credentials)

Run the entire system end-to-end **without** real Devin or GitHub credentials. Devin sessions progress automatically and GitHub comments are logged to the console.

```bash
# 1. Clone
git clone <your-repo>
cd devin-project

# 2. Copy env and enable simulation
cp .env.example .env
# Edit .env and set: SIMULATE_DEVIN=true

# 3. Run with Docker
docker-compose up --build

# 4. Trigger a simulated task
curl -X POST http://localhost:4242/api/simulate/trigger

# 5. Open the dashboard
open http://localhost:4242
```

The simulated Devin session will:
- Appear in the dashboard immediately
- Progress through statuses (running → waiting → completed)
- Generate chat messages that appear in real-time
- Complete automatically in ~60 seconds

---

## Quick Start (Real Mode)

### Prerequisites

- [Devin](https://devin.ai) account with a service user API key
- GitHub personal access token with `repo` scope
- A fork of [apache/superset](https://github.com/apache/superset)

### 1. Configure Environment

```bash
cp .env.example .env
```

Fill in your credentials:

```env
# Devin API
DEVIN_API_KEY=cog_your_key_here
DEVIN_ORG_ID=your_org_id

# GitHub
GITHUB_TOKEN=ghp_your_token_here
GITHUB_REPO_OWNER=your_username
GITHUB_REPO_NAME=superset

# Leave simulate mode off
SIMULATE_DEVIN=false
```

### 2. Run with Docker

```bash
docker-compose up --build
```

### 3. Trigger the Automation

Create an issue in your Superset fork and label it **`devin`**. Within 60 seconds:

1. The GitHub poller discovers the issue
2. A Devin session is created via the API
3. A comment is posted on the GitHub issue
4. The dashboard shows live status + Devin chat messages
5. When Devin completes, a final comment is posted

---

## Running Locally (No Docker)

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd dashboard && npm install && cd ..

# Build everything
npm run build

# Start the server
npm run dev
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/simulate/trigger` | Create a simulated task (requires `SIMULATE_DEVIN=true`) |
| `POST` | `/api/webhooks/github` | GitHub webhook receiver (for production deployments) |
| `GET`  | `/api/tasks` | List all tasks |
| `GET`  | `/api/tasks/:id` | Task detail + audit timeline |
| `GET`  | `/api/tasks/:id/messages` | Fetch Devin chat messages (proxied from Devin API) |
| `GET`  | `/api/metrics` | Dashboard KPIs |

---

## Project Structure

```
├── src/
│   ├── api/routes/        # Express routes (webhooks, tasks, metrics, simulate)
│   ├── db/                # Drizzle ORM schema + SQLite client
│   ├── jobs/              # Background pollers (GitHub + Devin session)
│   ├── services/          # Devin API client, GitHub client, orchestrator
│   ├── types/             # Shared TypeScript types
│   ├── utils/             # Config, error handlers
│   ├── app.ts             # Express app setup
│   └── index.ts           # Entry point
├── dashboard/             # Vue 3 + Tailwind SPA
│   ├── src/components/    # KpiCards, TaskTable, TaskTimeline
│   ├── src/views/         # DashboardView, TaskDetailView
│   └── ...
├── Dockerfile             # Multi-stage build (backend + frontend)
├── docker-compose.yml     # Single service with SQLite volume
└── .env.example           # Environment variable template
```

---

## How It Works

### 1. Trigger
A GitHub issue is labeled `devin`.

### 2. Discovery
Every 60 seconds, the GitHub poller queries the GitHub API for issues with the `devin` label. If a new issue is found, a Task is created in SQLite.

### 3. Session Creation
The orchestrator calls `POST /v3/organizations/{org_id}/sessions` with a prompt derived from the issue title and body.

### 4. GitHub Comment
A comment is posted on the issue linking to the Devin session.

### 5. Polling
Every 30 seconds, the Devin poller checks session status. Changes are logged to the audit trail.

### 6. Completion
When Devin reaches a terminal state (`exit`, `error`, `suspended`), the task status is updated and a final GitHub comment is posted.

### 7. Observability
The Vue dashboard displays:
- **KPIs**: Total tasks, active sessions, completion rate, avg resolution time
- **Task Table**: All tasks with status badges and links
- **Audit Timeline**: Immutable event log for every task
- **Devin Chat**: Real-time messages from the Devin session

---

## Simulation Mode

Set `SIMULATE_DEVIN=true` in your `.env` to run without real API credentials.

| Feature | Real Mode | Simulate Mode |
|---------|-----------|---------------|
| Devin sessions | Real API calls | Auto-progress every 30s |
| GitHub comments | Posted to repo | Logged to console |
| Messages | Fetched from Devin | Generated based on elapsed time |
| Resolution time | Actual Devin duration | ~60 seconds |

---

## Extending This

- **Security scanner integration**: Connect Snyk/Dependabot to auto-create issues
- **Approval gates**: Add a human-in-the-loop check before high-risk PRs
- **Cost tracking**: Pull Devin enterprise metrics to show $/PR to finance
- **Slack notifications**: Add Slack webhooks for real-time alerts
- **Webhook mode**: Deploy to Render/Railway and use `POST /api/webhooks/github` for instant triggers

---

## Tech Stack

- **Backend**: Node.js + Express + TypeScript
- **Database**: SQLite + Drizzle ORM
- **Frontend**: Vue 3 + Vite + Tailwind CSS
- **AI Agent**: Devin API v3
- **Deployment**: Docker (single container)
