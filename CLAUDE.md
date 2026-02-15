# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

A real-time dashboard for monitoring Claude Code agent teams. It reads team/task/message data from `~/.claude/teams/` and `~/.claude/tasks/` directories on disk, watches for file changes, and pushes updates to the browser over WebSocket.

## Commands

```bash
# Install dependencies (pnpm monorepo)
pnpm install

# Run server (Express + WebSocket, port 3001)
cd server && pnpm dev

# Run client (Vite dev server, proxies /api and /ws to :3001)
cd client && pnpm dev

# Build
cd client && pnpm build    # Vite build
cd server && pnpm build    # TypeScript compile
```

Both server and client must be running for the dashboard to work. The Vite dev server proxies `/api` and `/ws` to `localhost:3001`.

## Architecture

**Monorepo** with three packages (`pnpm-workspace.yaml`):
- `shared/` — TypeScript types only (no runtime code), imported as `@agent-dash/shared`
- `server/` — Express + WebSocket server (`@agent-dash/server`)
- `client/` — React + Vite SPA (`@agent-dash/client`)

### Data Flow

The server is **read-only** — it never writes to disk. All data originates from Claude Code's own file operations in `~/.claude/`.

1. **File Watcher** (`server/src/watchers/fileWatcher.ts`) — uses chokidar to watch `~/.claude/teams/` and `~/.claude/tasks/`. Emits typed events: `team:updated`, `task:updated`, `task:created`, `message:new`
2. **WS Notifier** (`server/src/watchers/wsNotifier.ts`) — listens to FileWatcher events, reads the updated data via service readers, broadcasts WSEvent payloads to all connected WebSocket clients. Sends a full `snapshot` on new connections.
3. **Service Readers** (`server/src/services/`) — pure read functions that parse JSON files:
   - `teamReader.ts` — reads `~/.claude/teams/{name}/config.json`
   - `taskReader.ts` — reads `~/.claude/tasks/{name}/*.json` (skips `.lock`, `.highwatermark`)
   - `messageReader.ts` — reads `~/.claude/teams/{name}/inboxes/{agent}.json`, parses raw inbox messages and classifies their `MessageType`
   - `statusInferrer.ts` — determines agent status (active/idle/shutdown) by examining the latest message from each agent in the team-lead's inbox

### Client Architecture

- **State**: Single Zustand store (`client/src/stores/dataStore.ts`) holds all teams, tasks, messages, and selected team
- **WebSocket hook** (`client/src/hooks/useWebSocket.ts`) connects on mount, dispatches incoming WSEvents to the store, reconnects with exponential backoff
- **Views**: Three tabs — Task Board (kanban columns by status), Dependencies (task graph via `@xyflow/react`), Messages (filterable timeline)
- **Path alias**: `@/` maps to `client/src/`

### Shared Types

All WebSocket event types and data shapes are in `shared/src/types/`. Key types: `TeamOverview`, `Task`, `ParsedMessage`, `WSEvent<T>`, `SnapshotData`.

### REST API

All endpoints are GET-only:
- `GET /api/teams` — list teams with agent statuses
- `GET /api/teams/:name` — single team
- `GET /api/teams/:name/tasks` — tasks for a team
- `GET /api/teams/:name/messages` — messages (optional `?agent=` and `?type=` filters)

### Styling

Tailwind CSS v4 with custom theme tokens defined in `client/src/index.css` using `@theme`. Color tokens follow the pattern `bg-*`, `text-*`, `border-*`, `accent-*`, `status-*`. Dark theme only.
