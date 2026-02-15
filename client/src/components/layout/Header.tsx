import type { TeamOverview } from '@agent-dash/shared';

export function Header({
  team,
  connected,
}: {
  team: TeamOverview | null;
  connected: boolean;
}) {
  if (!team) {
    return (
      <header className="h-14 bg-bg-secondary border-b border-border-subtle flex items-center px-6">
        <span className="text-text-muted">Select a team</span>
      </header>
    );
  }

  return (
    <header className="h-14 bg-bg-secondary border-b border-border-subtle flex items-center justify-between px-6">
      <div className="flex items-center gap-3 min-w-0">
        <h1 className="text-lg font-semibold text-text-primary truncate">
          {team.name}
        </h1>
        <span className="text-xs bg-bg-elevated text-text-secondary px-2 py-0.5 rounded-full shrink-0">
          {team.memberCount} members
        </span>
        <span className="text-sm text-text-muted truncate hidden lg:block">
          {team.description}
        </span>
      </div>
      <div className="flex items-center gap-2 text-xs text-text-muted shrink-0">
        <span
          className={`w-2 h-2 rounded-full ${connected ? 'bg-accent-green' : 'bg-accent-red'}`}
        />
        {connected ? 'Connected' : 'Disconnected'}
      </div>
    </header>
  );
}
