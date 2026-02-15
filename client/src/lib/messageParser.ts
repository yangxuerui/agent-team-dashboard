import type { MessageType } from '@agent-dash/shared';

const typeLabels: Record<MessageType, string> = {
  text: 'Message',
  task_assignment: 'Task Assignment',
  idle_notification: 'Idle',
  shutdown_request: 'Shutdown Request',
  shutdown_approved: 'Shutdown Approved',
  task_completed: 'Task Completed',
  unknown: 'Unknown',
};

const typeColors: Record<MessageType, string> = {
  text: 'text-accent-blue',
  task_assignment: 'text-accent-purple',
  idle_notification: 'text-accent-yellow',
  shutdown_request: 'text-accent-red',
  shutdown_approved: 'text-status-shutdown',
  task_completed: 'text-accent-green',
  unknown: 'text-text-muted',
};

const typeBgColors: Record<MessageType, string> = {
  text: 'bg-accent-blue/10',
  task_assignment: 'bg-accent-purple/10',
  idle_notification: 'bg-accent-yellow/10',
  shutdown_request: 'bg-accent-red/10',
  shutdown_approved: 'bg-status-shutdown/10',
  task_completed: 'bg-accent-green/10',
  unknown: 'bg-text-muted/10',
};

export function getMessageTypeLabel(type: MessageType): string {
  return typeLabels[type] ?? 'Unknown';
}

export function getMessageTypeColor(type: MessageType): string {
  return typeColors[type] ?? 'text-text-muted';
}

export function getMessageTypeBgColor(type: MessageType): string {
  return typeBgColors[type] ?? 'bg-text-muted/10';
}

export function formatTimestamp(ts: string): string {
  const date = new Date(ts);
  const now = Date.now();
  const diff = now - date.getTime();

  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) {
    const mins = Math.floor(diff / 60_000);
    return `${mins} min ago`;
  }
  if (diff < 86_400_000) {
    const hours = Math.floor(diff / 3_600_000);
    return `${hours}h ago`;
  }
  const days = Math.floor(diff / 86_400_000);
  return `${days}d ago`;
}
