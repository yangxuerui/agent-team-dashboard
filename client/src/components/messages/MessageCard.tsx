import type { ParsedMessage } from '@agent-dash/shared';
import { MemberAvatar } from '../team/MemberAvatar';
import {
  getMessageTypeLabel,
  getMessageTypeColor,
  getMessageTypeBgColor,
  formatTimestamp,
} from '@/lib/messageParser';

export function MessageCard({ message }: { message: ParsedMessage }) {
  const typeColor = getMessageTypeColor(message.type);
  const typeBg = getMessageTypeBgColor(message.type);

  // System-style messages
  if (
    message.type === 'idle_notification' ||
    message.type === 'shutdown_request' ||
    message.type === 'shutdown_approved'
  ) {
    return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded ${typeBg}`}>
        <span className={`text-xs font-medium ${typeColor}`}>
          {getMessageTypeLabel(message.type)}
        </span>
        <span className="text-xs text-text-muted">--</span>
        <span className="text-xs font-mono text-text-secondary">
          {message.from}
        </span>
        {message.type === 'idle_notification' && message.idleReason && (
          <span className="text-xs text-text-muted">
            ({message.idleReason})
          </span>
        )}
        {message.type === 'shutdown_request' && message.shutdownReason && (
          <span className="text-xs text-text-muted">
            {message.shutdownReason}
          </span>
        )}
        <span className="ml-auto text-[10px] text-text-muted">
          {formatTimestamp(message.timestamp)}
        </span>
      </div>
    );
  }

  // Task assignment
  if (message.type === 'task_assignment') {
    return (
      <div className={`rounded-lg p-3 ${typeBg} border border-accent-purple/20`}>
        <div className="flex items-center gap-2 mb-2">
          <MemberAvatar name={message.from} status="active" size="sm" />
          <span className="text-xs font-mono font-medium text-text-primary">
            {message.from}
          </span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded ${typeColor} bg-accent-purple/20`}>
            {getMessageTypeLabel(message.type)}
          </span>
          <span className="text-[10px] text-text-muted ml-auto">
            {formatTimestamp(message.timestamp)}
          </span>
        </div>
        {message.taskSubject && (
          <div className="text-sm font-medium text-text-primary mb-1">
            {message.taskId && (
              <span className="font-mono text-text-muted mr-1">
                #{message.taskId}
              </span>
            )}
            {message.taskSubject}
          </div>
        )}
        <div className="text-xs text-text-secondary line-clamp-3 whitespace-pre-wrap">
          {message.rawText}
        </div>
      </div>
    );
  }

  // Task completed
  if (message.type === 'task_completed') {
    return (
      <div className={`rounded-lg p-3 ${typeBg} border border-accent-green/20`}>
        <div className="flex items-center gap-2 mb-1">
          <MemberAvatar name={message.from} status="active" size="sm" />
          <span className="text-xs font-mono font-medium text-text-primary">
            {message.from}
          </span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded ${typeColor} bg-accent-green/20`}>
            {getMessageTypeLabel(message.type)}
          </span>
          <span className="text-[10px] text-text-muted ml-auto">
            {formatTimestamp(message.timestamp)}
          </span>
        </div>
        <div className="text-xs text-text-secondary whitespace-pre-wrap line-clamp-3">
          {message.rawText}
        </div>
      </div>
    );
  }

  // Default text message
  return (
    <div className="flex gap-3 p-3">
      <MemberAvatar name={message.from} status="active" size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono font-medium text-text-primary">
            {message.from}
          </span>
          {message.to && (
            <>
              <span className="text-[10px] text-text-muted">-&gt;</span>
              <span className="text-xs font-mono text-text-secondary">
                {message.to}
              </span>
            </>
          )}
          <span className="text-[10px] text-text-muted ml-auto shrink-0">
            {formatTimestamp(message.timestamp)}
          </span>
        </div>
        {message.summary && (
          <div className="text-xs text-text-muted mb-1">{message.summary}</div>
        )}
        <div className="text-xs text-text-secondary whitespace-pre-wrap break-words">
          {message.rawText.length > 500
            ? message.rawText.slice(0, 500) + '...'
            : message.rawText}
        </div>
      </div>
    </div>
  );
}
