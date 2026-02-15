import type { TeamOverview, Task, ParsedMessage } from '@agent-dash/shared';

const BASE = '';

export async function fetchTeams(): Promise<TeamOverview[]> {
  const res = await fetch(`${BASE}/api/teams`);
  if (!res.ok) throw new Error(`Failed to fetch teams: ${res.status}`);
  return res.json();
}

export async function fetchTeam(name: string): Promise<TeamOverview> {
  const res = await fetch(`${BASE}/api/teams/${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error(`Failed to fetch team: ${res.status}`);
  return res.json();
}

export async function fetchTasks(team: string): Promise<Task[]> {
  const res = await fetch(
    `${BASE}/api/teams/${encodeURIComponent(team)}/tasks`
  );
  if (!res.ok) throw new Error(`Failed to fetch tasks: ${res.status}`);
  return res.json();
}

export async function fetchMessages(
  team: string,
  filters?: { agent?: string; type?: string }
): Promise<ParsedMessage[]> {
  const params = new URLSearchParams();
  if (filters?.agent) params.set('agent', filters.agent);
  if (filters?.type) params.set('type', filters.type);
  const qs = params.toString();
  const res = await fetch(
    `${BASE}/api/teams/${encodeURIComponent(team)}/messages${qs ? `?${qs}` : ''}`
  );
  if (!res.ok) throw new Error(`Failed to fetch messages: ${res.status}`);
  return res.json();
}
