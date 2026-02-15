import fs from 'node:fs/promises';
import path from 'node:path';
import { TEAMS_DIR } from '../config.js';
import type { RawInboxMessage, ParsedMessage, MessageType } from '@agent-dash/shared';

function parseMessage(raw: RawInboxMessage, agentName: string, index: number): ParsedMessage {
  const base: ParsedMessage = {
    id: `${agentName}-${index}`,
    from: raw.from,
    to: agentName,
    type: 'text',
    timestamp: raw.timestamp,
    summary: raw.summary,
    color: raw.color,
    read: raw.read,
    rawText: raw.text,
  };

  try {
    const parsed = JSON.parse(raw.text);
    if (parsed && typeof parsed === 'object' && typeof parsed.type === 'string') {
      base.type = parsed.type as MessageType;
      base.parsedData = parsed;

      switch (parsed.type) {
        case 'task_assignment':
          base.taskId = parsed.taskId;
          base.taskSubject = parsed.subject;
          break;
        case 'idle_notification':
          base.idleReason = parsed.idleReason;
          break;
        case 'shutdown_request':
          base.requestId = parsed.requestId;
          base.shutdownReason = parsed.reason;
          break;
        case 'shutdown_approved':
          base.requestId = parsed.requestId;
          break;
        case 'task_completed':
          base.taskId = parsed.taskId;
          break;
      }
    }
  } catch {
    // Not JSON, keep as text type
  }

  return base;
}

export async function getAgentMessages(teamName: string, agentName: string): Promise<ParsedMessage[]> {
  try {
    const inboxPath = path.join(TEAMS_DIR, teamName, 'inboxes', `${agentName}.json`);
    const raw = await fs.readFile(inboxPath, 'utf-8');
    const messages = JSON.parse(raw) as RawInboxMessage[];
    return messages.map((msg, i) => parseMessage(msg, agentName, i));
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.error(`Error reading inbox for ${agentName} in ${teamName}:`, err);
    }
    return [];
  }
}

export async function getAllTeamMessages(teamName: string): Promise<ParsedMessage[]> {
  const allMessages: ParsedMessage[] = [];
  const inboxDir = path.join(TEAMS_DIR, teamName, 'inboxes');

  try {
    const entries = await fs.readdir(inboxDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      const agentName = entry.name.replace('.json', '');
      const messages = await getAgentMessages(teamName, agentName);
      allMessages.push(...messages);
    }
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.error(`Error reading inboxes for team ${teamName}:`, err);
    }
  }

  return allMessages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}
