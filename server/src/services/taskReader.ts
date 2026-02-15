import fs from 'node:fs/promises';
import path from 'node:path';
import { TASKS_DIR } from '../config.js';
import type { Task } from '@agent-dash/shared';

const SKIP_FILES = new Set(['.lock', '.highwatermark']);

export async function getTeamTasks(teamName: string): Promise<Task[]> {
  const tasks: Task[] = [];
  const teamTaskDir = path.join(TASKS_DIR, teamName);

  try {
    const entries = await fs.readdir(teamTaskDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (SKIP_FILES.has(entry.name)) continue;
      if (!entry.name.endsWith('.json')) continue;

      try {
        const filePath = path.join(teamTaskDir, entry.name);
        const raw = await fs.readFile(filePath, 'utf-8');
        const task = JSON.parse(raw) as Task;
        tasks.push(task);
      } catch {
        // Skip malformed task files
      }
    }
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.error(`Error reading tasks for team ${teamName}:`, err);
    }
  }

  return tasks.sort((a, b) => Number(a.id) - Number(b.id));
}
