import { EventEmitter } from 'node:events';
import path from 'node:path';
import fs from 'node:fs/promises';
import { watch, type FSWatcher as ChokidarWatcher } from 'chokidar';
import { TEAMS_DIR, TASKS_DIR } from '../config.js';
import type { RawInboxMessage } from '@agent-dash/shared';

export interface FileWatcherEvents {
  'team:updated': [teamName: string];
  'task:updated': [teamName: string, taskId: string];
  'task:created': [teamName: string, taskId: string];
  'message:new': [teamName: string, agentName: string];
}

export class FileWatcher extends EventEmitter {
  private inboxCounts = new Map<string, number>();
  private knownTaskFiles = new Set<string>();
  private watcher: ChokidarWatcher | null = null;

  async start(): Promise<void> {
    // Initialize inbox counts
    await this.initInboxCounts();
    // Initialize known task files
    await this.initKnownTaskFiles();

    this.watcher = watch([TEAMS_DIR, TASKS_DIR], {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 100 },
      depth: 4,
    });

    this.watcher.on('change', (filePath) => this.handleChange(filePath));
    this.watcher.on('add', (filePath) => this.handleAdd(filePath));
  }

  stop(): void {
    this.watcher?.close();
  }

  private async initInboxCounts(): Promise<void> {
    try {
      const teamDirs = await fs.readdir(TEAMS_DIR, { withFileTypes: true });
      for (const teamDir of teamDirs) {
        if (!teamDir.isDirectory()) continue;
        const inboxDir = path.join(TEAMS_DIR, teamDir.name, 'inboxes');
        try {
          const inboxFiles = await fs.readdir(inboxDir);
          for (const file of inboxFiles) {
            if (!file.endsWith('.json')) continue;
            const filePath = path.join(inboxDir, file);
            try {
              const raw = await fs.readFile(filePath, 'utf-8');
              const messages = JSON.parse(raw) as RawInboxMessage[];
              this.inboxCounts.set(filePath, messages.length);
            } catch {
              this.inboxCounts.set(filePath, 0);
            }
          }
        } catch {
          // No inboxes dir
        }
      }
    } catch {
      // TEAMS_DIR doesn't exist yet
    }
  }

  private async initKnownTaskFiles(): Promise<void> {
    try {
      const teamDirs = await fs.readdir(TASKS_DIR, { withFileTypes: true });
      for (const teamDir of teamDirs) {
        if (!teamDir.isDirectory()) continue;
        const taskDir = path.join(TASKS_DIR, teamDir.name);
        try {
          const files = await fs.readdir(taskDir);
          for (const file of files) {
            if (file.endsWith('.json')) {
              this.knownTaskFiles.add(path.join(taskDir, file));
            }
          }
        } catch {
          // Skip
        }
      }
    } catch {
      // TASKS_DIR doesn't exist yet
    }
  }

  private handleChange(filePath: string): void {
    if (filePath.includes(path.join('teams', ''))) {
      this.handleTeamFileChange(filePath);
    } else if (filePath.includes(path.join('tasks', ''))) {
      this.handleTaskFileChange(filePath);
    }
  }

  private handleAdd(filePath: string): void {
    if (filePath.includes(path.join('teams', ''))) {
      this.handleTeamFileChange(filePath);
    } else if (filePath.includes(path.join('tasks', ''))) {
      this.handleTaskFileAdd(filePath);
    }
  }

  private handleTeamFileChange(filePath: string): void {
    const relativePath = path.relative(TEAMS_DIR, filePath);
    const parts = relativePath.split(path.sep);
    const teamName = parts[0];

    if (parts[1] === 'config.json') {
      this.emit('team:updated', teamName);
      return;
    }

    if (parts[1] === 'inboxes' && parts[2]?.endsWith('.json')) {
      this.checkForNewMessages(filePath, teamName, parts[2].replace('.json', ''));
    }
  }

  private async checkForNewMessages(filePath: string, teamName: string, agentName: string): Promise<void> {
    try {
      const raw = await fs.readFile(filePath, 'utf-8');
      const messages = JSON.parse(raw) as RawInboxMessage[];
      const prevCount = this.inboxCounts.get(filePath) ?? 0;
      const newCount = messages.length;

      if (newCount > prevCount) {
        this.inboxCounts.set(filePath, newCount);
        this.emit('message:new', teamName, agentName);
      } else {
        this.inboxCounts.set(filePath, newCount);
      }
    } catch {
      // File might be partially written
    }
  }

  private handleTaskFileChange(filePath: string): void {
    const relativePath = path.relative(TASKS_DIR, filePath);
    const parts = relativePath.split(path.sep);
    if (parts.length < 2) return;

    const teamName = parts[0];
    const fileName = parts[1];
    if (!fileName.endsWith('.json')) return;

    const taskId = fileName.replace('.json', '');
    this.emit('task:updated', teamName, taskId);
  }

  private handleTaskFileAdd(filePath: string): void {
    const relativePath = path.relative(TASKS_DIR, filePath);
    const parts = relativePath.split(path.sep);
    if (parts.length < 2) return;

    const teamName = parts[0];
    const fileName = parts[1];
    if (!fileName.endsWith('.json')) return;

    const taskId = fileName.replace('.json', '');

    if (this.knownTaskFiles.has(filePath)) {
      this.emit('task:updated', teamName, taskId);
    } else {
      this.knownTaskFiles.add(filePath);
      this.emit('task:created', teamName, taskId);
    }
  }
}
