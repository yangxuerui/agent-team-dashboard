import path from 'node:path';
import os from 'node:os';

export const CLAUDE_DIR = path.join(os.homedir(), '.claude');
export const TEAMS_DIR = path.join(CLAUDE_DIR, 'teams');
export const TASKS_DIR = path.join(CLAUDE_DIR, 'tasks');
export const PORT = Number(process.env.PORT) || 3001;
