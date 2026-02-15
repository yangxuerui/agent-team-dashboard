import { useDataStore } from '@/stores/dataStore';
import type { TeamOverview } from '@agent-dash/shared';

export function Sidebar({ connected }: { connected: boolean }) {
  const teams = useDataStore((s) => s.teams);
  const selectedTeam = useDataStore((s) => s.selectedTeam);
  const setSelectedTeam = useDataStore((s) => s.setSelectedTeam);

  return (
    <aside className="w-64 bg-bg-secondary border-r border-border-subtle flex flex-col h-full shrink-0">
      <div className="p-4 border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <div className="text-lg font-semibold text-text-primary">
            Agent Teams
          </div>
          <span
            className={`w-2 h-2 rounded-full ${connected ? 'bg-accent-green' : 'bg-accent-red'}`}
            title={connected ? 'Connected' : 'Disconnected'}
          />
        </div>
        <div className="text-xs text-text-muted mt-1">
          {connected ? 'Live' : 'Reconnecting...'}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        {teams.length === 0 && (
          <div className="text-text-muted text-sm p-3">No teams found</div>
        )}
        {teams.map((team) => (
          <TeamItem
            key={team.name}
            team={team}
            active={selectedTeam === team.name}
            onClick={() => setSelectedTeam(team.name)}
          />
        ))}
      </nav>

      <div className="p-3 border-t border-border-subtle text-xs text-text-muted">
        {teams.length} team{teams.length !== 1 ? 's' : ''}
      </div>
    </aside>
  );
}

function TeamItem({
  team,
  active,
  onClick,
}: {
  team: TeamOverview;
  active: boolean;
  onClick: () => void;
}) {
  const activeMembers = team.members.filter((m) => m.status === 'active').length;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-3 rounded-lg mb-1 transition-colors ${
        active
          ? 'bg-accent-blue/15 border border-accent-blue/30'
          : 'hover:bg-bg-card-hover border border-transparent'
      }`}
    >
      <div className="font-medium text-sm text-text-primary truncate">
        {team.name}
      </div>
      <div className="text-xs text-text-secondary mt-1 truncate">
        {team.description}
      </div>
      <div className="flex items-center gap-2 mt-2 text-xs text-text-muted">
        <span>{team.memberCount} members</span>
        {activeMembers > 0 && (
          <span className="text-accent-green">{activeMembers} active</span>
        )}
      </div>
    </button>
  );
}
