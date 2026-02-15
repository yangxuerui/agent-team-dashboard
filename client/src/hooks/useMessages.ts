import { useEffect, useState, useMemo } from 'react';
import { useDataStore } from '@/stores/dataStore';
import { fetchMessages } from '@/lib/api';
import type { MessageType, ParsedMessage } from '@agent-dash/shared';

const EMPTY_MESSAGES: ParsedMessage[] = [];

export function useMessages(teamName: string | null) {
  const allMessages = useDataStore((s) =>
    teamName ? (s.messages[teamName] ?? EMPTY_MESSAGES) : EMPTY_MESSAGES
  );
  const setMessages = useDataStore((s) => s.setMessages);
  const [agentFilter, setAgentFilter] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<MessageType | null>(null);

  useEffect(() => {
    if (!teamName) return;
    fetchMessages(teamName)
      .then((m) => setMessages(teamName, m))
      .catch(() => {
        // WebSocket snapshot will populate messages
      });
  }, [teamName, setMessages]);

  const filtered = useMemo(() => {
    let msgs = allMessages;
    if (agentFilter) {
      msgs = msgs.filter(
        (m) => m.from === agentFilter || m.to === agentFilter
      );
    }
    if (typeFilter) {
      msgs = msgs.filter((m) => m.type === typeFilter);
    }
    return msgs;
  }, [allMessages, agentFilter, typeFilter]);

  return {
    messages: filtered,
    allMessages,
    agentFilter,
    setAgentFilter,
    typeFilter,
    setTypeFilter,
  };
}
