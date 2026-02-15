import { useEffect, useRef } from 'react';
import type { ParsedMessage } from '@agent-dash/shared';
import { MessageCard } from './MessageCard';

export function MessageTimeline({
  messages,
}: {
  messages: ParsedMessage[];
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    // Only auto-scroll if user is near the bottom
    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 150;
    if (isNearBottom) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className="text-text-muted text-sm p-4 text-center">
        No messages
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto space-y-1">
      {messages.map((msg) => (
        <MessageCard key={msg.id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
