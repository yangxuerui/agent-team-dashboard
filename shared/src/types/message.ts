export type MessageType =
  | 'text'
  | 'task_assignment'
  | 'idle_notification'
  | 'shutdown_request'
  | 'shutdown_approved'
  | 'task_completed'
  | 'unknown';

export interface RawInboxMessage {
  from: string;
  text: string;
  summary?: string;
  timestamp: string;
  color?: string;
  read?: boolean;
}

export interface ParsedMessage {
  id: string;
  from: string;
  to: string;
  type: MessageType;
  timestamp: string;
  summary?: string;
  color?: string;
  read?: boolean;
  // Parsed content
  rawText: string;
  parsedData?: Record<string, unknown>;
  // Extracted fields for specific types
  taskId?: string;
  taskSubject?: string;
  idleReason?: string;
  requestId?: string;
  shutdownReason?: string;
}
