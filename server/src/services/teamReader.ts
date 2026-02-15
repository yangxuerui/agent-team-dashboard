import fs from 'node:fs/promises';
import path from 'node:path';
import { TEAMS_DIR } from '../config.js';
import type { TeamConfig } from '@agent-dash/shared';

export async function listTeams(): Promise<TeamConfig[]> {
  const teams: TeamConfig[] = [];
  try {
    const entries = await fs.readdir(TEAMS_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const config = await getTeam(entry.name);
      if (config) teams.push(config);
    }
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.error('Error listing teams:', err);
    }
  }
  return teams;
}

export async function getTeam(name: string): Promise<TeamConfig | null> {
  try {
    const configPath = path.join(TEAMS_DIR, name, 'config.json');
    const raw = await fs.readFile(configPath, 'utf-8');
    return JSON.parse(raw) as TeamConfig;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.error(`Error reading team ${name}:`, err);
    }
    return null;
  }
}
