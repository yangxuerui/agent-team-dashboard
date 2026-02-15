import type { Task, TeamOverview } from '@agent-dash/shared';

export function StatusBar({
  team,
  tasks,
}: {
  team: TeamOverview | null;
  tasks: Task[];
}) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const pending = tasks.filter((t) => t.status === 'pending').length;
  const activeAgents =
    team?.members.filter((m) => m.status === 'active').length ?? 0;

  return (
    <footer className="h-8 bg-bg-secondary border-t border-border-subtle flex items-center px-4 text-xs text-text-muted gap-6">
      <span>
        Tasks: <span className="text-text-secondary">{total}</span>
      </span>
      <span>
        Completed:{' '}
        <span className="text-accent-green">{completed}</span>
      </span>
      <span>
        In Progress:{' '}
        <span className="text-accent-blue">{inProgress}</span>
      </span>
      <span>
        Pending: <span className="text-text-secondary">{pending}</span>
      </span>
      <span>
        Active Agents:{' '}
        <span className="text-accent-green">{activeAgents}</span>
      </span>
    </footer>
  );
}
