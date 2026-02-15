import { useEffect } from 'react';
import { useDataStore } from '@/stores/dataStore';
import { fetchTasks } from '@/lib/api';
import type { Task } from '@agent-dash/shared';

const EMPTY_TASKS: Task[] = [];

export function useTasks(teamName: string | null) {
  const tasks = useDataStore((s) =>
    teamName ? (s.tasks[teamName] ?? EMPTY_TASKS) : EMPTY_TASKS
  );
  const setTasks = useDataStore((s) => s.setTasks);

  useEffect(() => {
    if (!teamName) return;
    fetchTasks(teamName)
      .then((t) => setTasks(teamName, t))
      .catch(() => {
        // WebSocket snapshot will populate tasks
      });
  }, [teamName, setTasks]);

  return tasks;
}
