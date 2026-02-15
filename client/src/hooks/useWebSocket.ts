import { useEffect, useRef, useState } from 'react';
import { useDataStore } from '@/stores/dataStore';
import type {
  WSEvent,
  SnapshotData,
  TeamUpdatedData,
  TaskUpdatedData,
  TaskCreatedData,
  MessageNewData,
  AgentStatusData,
  AgentStatus,
} from '@agent-dash/shared';

export function useWebSocket() {
  const [reconnecting, setReconnecting] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const store = useDataStore;

  useEffect(() => {
    function connect() {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        store.getState().setWsConnected(true);
        setReconnecting(false);
        retryRef.current = 0;
      };

      ws.onmessage = (e) => {
        try {
          const event = JSON.parse(e.data) as WSEvent;
          handleEvent(event);
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        store.getState().setWsConnected(false);
        wsRef.current = null;
        scheduleReconnect();
      };

      ws.onerror = () => {
        ws.close();
      };
    }

    function scheduleReconnect() {
      setReconnecting(true);
      const delay = Math.min(1000 * 2 ** retryRef.current, 30000);
      retryRef.current++;
      timerRef.current = setTimeout(connect, delay);
    }

    function handleEvent(event: WSEvent) {
      const s = store.getState();
      switch (event.type) {
        case 'snapshot': {
          const data = event.data as SnapshotData;
          s.setTeams(data.teams);
          for (const [team, tasks] of Object.entries(data.tasks)) {
            s.setTasks(team, tasks);
          }
          for (const [team, msgs] of Object.entries(data.messages)) {
            s.setMessages(team, msgs);
          }
          if (!s.selectedTeam && data.teams.length > 0) {
            s.setSelectedTeam(data.teams[0].name);
          }
          break;
        }
        case 'team:updated': {
          const data = event.data as TeamUpdatedData;
          s.updateTeam(data.team);
          break;
        }
        case 'task:updated': {
          const data = event.data as TaskUpdatedData;
          s.updateTask(event.team, data.task);
          break;
        }
        case 'task:created': {
          const data = event.data as TaskCreatedData;
          s.addTask(event.team, data.task);
          break;
        }
        case 'message:new': {
          const data = event.data as MessageNewData;
          s.addMessage(event.team, data.message);
          break;
        }
        case 'agent:status': {
          const data = event.data as AgentStatusData;
          const teams = s.teams.map((t) => {
            if (t.name !== data.team) return t;
            return {
              ...t,
              members: t.members.map((m) =>
                m.name === data.agentName
                  ? { ...m, status: data.status as AgentStatus }
                  : m
              ),
            };
          });
          s.setTeams(teams);
          break;
        }
      }
    }

    connect();

    return () => {
      clearTimeout(timerRef.current);
      wsRef.current?.close();
    };
  }, [store]);

  const connected = useDataStore((s) => s.wsConnected);

  return { connected, reconnecting };
}
