# Agent Team Dashboard

A real-time dashboard for monitoring [Claude Code](https://claude.ai/code) agent teams. It reads team/task/message data from `~/.claude/` on disk, watches for file changes, and pushes updates to the browser over WebSocket.

![Dashboard](https://img.shields.io/badge/status-beta-yellow)

## Features

- **Task Board** — Kanban-style view of all tasks grouped by status
- **Dependency Graph** — Interactive visualization of task dependencies
- **Message Timeline** — Filterable timeline of inter-agent messages
- **Real-time Updates** — WebSocket-powered live refresh via file watching
- **Agent Status** — Active / idle / shutdown status for each team member

## Quick Start

```bash
# Clone
git clone https://github.com/<your-username>/agent-team-dashboard.git
cd agent-team-dashboard

# Install
pnpm install

# Build
pnpm run build

# Start
pnpm start
```

Open http://localhost:3001 in your browser.

> **Custom port:** `PORT=8080 pnpm start`

## Development

Run client and server separately for hot-reload:

```bash
# Terminal 1 — API + WebSocket server
cd server && pnpm dev

# Terminal 2 — Vite dev server (proxies to :3001)
cd client && pnpm dev
```

## Architecture

```
agent-team-dashboard/
├── shared/          # TypeScript types (no runtime code)
├── server/          # Express + WebSocket + file watcher
│   └── src/
│       ├── routes/      # REST API (read-only)
│       ├── services/    # File readers & status inference
│       └── watchers/    # chokidar file watcher + WS notifier
├── client/          # React + Vite SPA
│   └── src/
│       ├── components/  # UI components
│       ├── hooks/       # WebSocket, data fetching
│       └── stores/      # Zustand state management
└── package.json     # Root build & start scripts
```

**Data flow:** File system (`~/.claude/`) → chokidar watcher → WebSocket → Zustand store → React UI

The server is **read-only** — it never writes to disk.

## API

| Endpoint | Description |
|---|---|
| `GET /api/health` | Health check |
| `GET /api/teams` | List all teams with agent statuses |
| `GET /api/teams/:name` | Single team detail |
| `GET /api/teams/:name/tasks` | Tasks for a team |
| `GET /api/teams/:name/messages` | Messages (supports `?agent=` and `?type=` filters) |
| `ws://localhost:3001/ws` | WebSocket for real-time updates |

## Prerequisites

- Node.js >= 18
- [pnpm](https://pnpm.io/)
- [Claude Code](https://claude.ai/code) with [Agent Teams](https://code.claude.com/docs/en/agent-teams) enabled

## License

MIT
