import type { TeamMember, AgentStatus } from '@agent-dash/shared';
import { MemberAvatar } from './MemberAvatar';

const statusLabels: Record<AgentStatus, string> = {
  active: 'Active',
  idle: 'Idle',
  shutdown: 'Shutdown',
  unknown: 'Unknown',
};

const statusTextColors: Record<AgentStatus, string> = {
  active: 'text-status-active',
  idle: 'text-status-idle',
  shutdown: 'text-status-shutdown',
  unknown: 'text-status-unknown',
};

type MemberWithStatus = TeamMember & { status: AgentStatus };

export function MemberList({ members }: { members: MemberWithStatus[] }) {
  if (members.length === 0) {
    return (
      <div className="text-text-muted text-sm p-4">No members</div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
      {members.map((member) => (
        <div
          key={member.agentId}
          className="bg-bg-card rounded-lg p-3 border border-border-subtle hover:border-border transition-colors"
        >
          <div className="flex items-center gap-3">
            <MemberAvatar name={member.name} status={member.status} />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-text-primary truncate">
                {member.name}
              </div>
              <div className="text-xs text-text-muted truncate">
                {member.agentType}
                {member.model && (
                  <span className="ml-1 font-mono">({member.model})</span>
                )}
              </div>
            </div>
            <span
              className={`text-xs font-medium ${statusTextColors[member.status]}`}
            >
              {statusLabels[member.status]}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
