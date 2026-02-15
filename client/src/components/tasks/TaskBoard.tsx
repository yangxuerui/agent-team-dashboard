import type { Task, TaskStatus } from '@agent-dash/shared';
import { TaskCard } from './TaskCard';

const columns: { key: TaskStatus; label: string; color: string }[] = [
  { key: 'pending', label: 'Pending', color: 'text-status-pending' },
  { key: 'in_progress', label: 'In Progress', color: 'text-status-in-progress' },
  { key: 'completed', label: 'Completed', color: 'text-status-completed' },
];

export function TaskBoard({ tasks }: { tasks: Task[] }) {
  return (
    <div className="grid grid-cols-3 gap-4 h-full">
      {columns.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        return (
          <div key={col.key} className="flex flex-col min-h-0">
            <div className="flex items-center gap-2 mb-3 px-1">
              <span className={`text-sm font-medium ${col.color}`}>
                {col.label}
              </span>
              <span className="text-xs bg-bg-elevated text-text-muted px-1.5 py-0.5 rounded-full">
                {colTasks.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {colTasks.length === 0 && (
                <div className="text-xs text-text-muted p-3 text-center">
                  No tasks
                </div>
              )}
              {colTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
