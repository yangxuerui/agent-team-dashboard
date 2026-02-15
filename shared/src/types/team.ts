export interface TeamMember {
  agentId: string;
  name: string;
  agentType: string;
  model?: string;
  joinedAt: number;
  tmuxPaneId: string;
  cwd: string;
  subscriptions: string[];
}

export interface TeamConfig {
  name: string;
  description: string;
  createdAt: number;
  leadAgentId: string;
  leadSessionId: string;
  members: TeamMember[];
}

export type AgentStatus = 'active' | 'idle' | 'shutdown' | 'unknown';

export interface AgentStatusInfo {
  agentName: string;
  status: AgentStatus;
  lastSeen?: string;
  idleReason?: string;
}

export interface TeamOverview {
  name: string;
  description: string;
  createdAt: number;
  memberCount: number;
  members: (TeamMember & { status: AgentStatus })[];
}
