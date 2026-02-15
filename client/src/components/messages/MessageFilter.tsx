import type { MessageType, ParsedMessage } from '@agent-dash/shared';
import { getMessageTypeLabel } from '@/lib/messageParser';

const allTypes: MessageType[] = [
  'text',
  'task_assignment',
  'task_completed',
  'idle_notification',
  'shutdown_request',
  'shutdown_approved',
  'unknown',
];

export function MessageFilter({
  messages,
  agentFilter,
  setAgentFilter,
  typeFilter,
  setTypeFilter,
}: {
  messages: ParsedMessage[];
  agentFilter: string | null;
  setAgentFilter: (v: string | null) => void;
  typeFilter: MessageType | null;
  setTypeFilter: (v: MessageType | null) => void;
}) {
  // Extract unique agents from messages
  const agents = [...new Set(messages.map((m) => m.from))].sort();

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <select
        value={agentFilter ?? ''}
        onChange={(e) => setAgentFilter(e.target.value || null)}
        className="bg-bg-elevated text-text-secondary text-xs rounded px-2 py-1 border border-border-subtle focus:outline-none focus:border-accent-blue"
      >
        <option value="">All agents</option>
        {agents.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>

      <select
        value={typeFilter ?? ''}
        onChange={(e) =>
          setTypeFilter((e.target.value as MessageType) || null)
        }
        className="bg-bg-elevated text-text-secondary text-xs rounded px-2 py-1 border border-border-subtle focus:outline-none focus:border-accent-blue"
      >
        <option value="">All types</option>
        {allTypes.map((t) => (
          <option key={t} value={t}>
            {getMessageTypeLabel(t)}
          </option>
        ))}
      </select>

      {(agentFilter || typeFilter) && (
        <button
          onClick={() => {
            setAgentFilter(null);
            setTypeFilter(null);
          }}
          className="text-xs text-accent-blue hover:text-accent-blue/80 transition-colors"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
