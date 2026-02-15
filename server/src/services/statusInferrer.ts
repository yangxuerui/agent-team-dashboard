import type { AgentStatus, AgentStatusInfo, TeamConfig } from '@agent-dash/shared';
import { getAgentMessages } from './messageReader.js';

export async function inferAgentStatuses(teamName: string, teamConfig: TeamConfig): Promise<AgentStatusInfo[]> {
  const leadInbox = await getAgentMessages(teamName, 'team-lead');
  const statuses: AgentStatusInfo[] = [];

  for (const member of teamConfig.members) {
    const agentName = member.name;

    // Find the latest message from this agent in team-lead's inbox
    const messagesFromAgent = leadInbox.filter(m => m.from === agentName);
    const latest = messagesFromAgent.length > 0
      ? messagesFromAgent[messagesFromAgent.length - 1]
      : undefined;

    let status: AgentStatus = 'unknown';
    let idleReason: string | undefined;

    if (latest) {
      if (latest.type === 'shutdown_approved') {
        status = 'shutdown';
      } else if (latest.type === 'idle_notification') {
        status = 'idle';
        idleReason = latest.idleReason;
      } else {
        status = 'active';
      }
    }

    // Team lead is always considered active if no shutdown message
    if (agentName === 'team-lead') {
      status = 'active';
    }

    statuses.push({
      agentName,
      status,
      lastSeen: latest?.timestamp,
      idleReason,
    });
  }

  return statuses;
}
