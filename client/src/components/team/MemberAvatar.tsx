import type { AgentStatus } from '@agent-dash/shared';

const statusColors: Record<AgentStatus, string> = {
  active: 'bg-status-active',
  idle: 'bg-status-idle',
  shutdown: 'bg-status-shutdown',
  unknown: 'bg-status-unknown',
};

export function MemberAvatar({
  name,
  status,
  size = 'md',
}: {
  name: string;
  status: AgentStatus;
  size?: 'sm' | 'md' | 'lg';
}) {
  const initials = name
    .split('-')
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2);

  const sizeClasses = {
    sm: 'w-7 h-7 text-[10px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
  };

  const dotSizes = {
    sm: 'w-2 h-2 -bottom-0 -right-0',
    md: 'w-2.5 h-2.5 -bottom-0.5 -right-0.5',
    lg: 'w-3 h-3 -bottom-0.5 -right-0.5',
  };

  return (
    <div className="relative inline-flex">
      <div
        className={`${sizeClasses[size]} rounded-full bg-bg-elevated flex items-center justify-center font-mono font-medium text-text-secondary border border-border-subtle`}
      >
        {initials}
      </div>
      <span
        className={`absolute ${dotSizes[size]} rounded-full ${statusColors[status]} border-2 border-bg-secondary`}
      />
    </div>
  );
}
