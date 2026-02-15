import { useState } from 'react';
import type { Task, TaskStatus } from '@agent-dash/shared';

const statusColors: Record<TaskStatus, string> = {
  pending: 'bg-status-pending/20 text-status-pending',
  in_progress: 'bg-status-in-progress/20 text-status-in-progress',
  completed: 'bg-status-completed/20 text-status-completed',
};

const statusDots: Record<TaskStatus, string> = {
  pending: 'bg-status-pending',
  in_progress: 'bg-status-in-progress',
  completed: 'bg-status-completed',
};

export function TaskCard({ task }: { task: Task }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="bg-bg-card rounded-lg p-3 border border-border-subtle hover:border-border transition-colors cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start gap-2">
        <span
          className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${statusDots[task.status]}`}
        />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-text-primary">
            <span className="font-mono text-text-muted mr-1">#{task.id}</span>
            {task.subject}
          </div>

          {task.owner && (
            <span className="inline-block mt-1 text-xs bg-bg-elevated text-text-secondary px-1.5 py-0.5 rounded font-mono">
              {task.owner}
            </span>
          )}

          <div className="flex flex-wrap gap-1 mt-2">
            {task.blocks.map((id) => (
              <span
                key={`b-${id}`}
                className="text-[10px] px-1.5 py-0.5 rounded bg-accent-red/10 text-accent-red"
              >
                blocks #{id}
              </span>
            ))}
            {task.blockedBy.map((id) => (
              <span
                key={`bb-${id}`}
                className="text-[10px] px-1.5 py-0.5 rounded bg-accent-yellow/10 text-accent-yellow"
              >
                blocked by #{id}
              </span>
            ))}
          </div>

          {expanded && task.description && (
            <div className="mt-2 text-xs text-text-secondary whitespace-pre-wrap border-t border-border-subtle pt-2">
              {task.description}
            </div>
          )}
        </div>

        <span
          className={`text-[10px] px-1.5 py-0.5 rounded shrink-0 ${statusColors[task.status]}`}
        >
          {task.status.replace('_', ' ')}
        </span>
      </div>
    </div>
  );
}
