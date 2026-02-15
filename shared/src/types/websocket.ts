import type { TeamOverview } from './team.js';
import type { Task } from './task.js';
import type { ParsedMessage } from './message.js';

export type WSEventType =
  | 'snapshot'
  | 'team:updated'
  | 'task:updated'
  | 'task:created'
  | 'message:new'
  | 'agent:status';

export interface WSEvent<T = unknown> {
  type: WSEventType;
  team: string;
  data: T;
  timestamp: string;
}

export interface SnapshotData {
  teams: TeamOverview[];
  tasks: Record<string, Task[]>;
  messages: Record<string, ParsedMessage[]>;
}

export interface TeamUpdatedData {
  team: TeamOverview;
}

export interface TaskUpdatedData {
  task: Task;
}

export interface TaskCreatedData {
  task: Task;
}

export interface MessageNewData {
  message: ParsedMessage;
}

export interface AgentStatusData {
  agentName: string;
  status: string;
  team: string;
}
