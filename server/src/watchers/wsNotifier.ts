import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'node:http';
import type { WSEvent, SnapshotData, TeamOverview, AgentStatus } from '@agent-dash/shared';
import { listTeams } from '../services/teamReader.js';
import { getTeamTasks } from '../services/taskReader.js';
import { getAllTeamMessages, getAgentMessages } from '../services/messageReader.js';
import { inferAgentStatuses } from '../services/statusInferrer.js';
import { FileWatcher } from './fileWatcher.js';

export function createWSNotifier(server: Server, fileWatcher: FileWatcher): WebSocketServer {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', async (ws) => {
    console.log('WebSocket client connected');

    try {
      const snapshot = await buildSnapshot();
      const event: WSEvent<SnapshotData> = {
        type: 'snapshot',
        team: '*',
        data: snapshot,
        timestamp: new Date().toISOString(),
      };
      ws.send(JSON.stringify(event));
    } catch (err) {
      console.error('Error sending snapshot:', err);
    }

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  fileWatcher.on('team:updated', async (teamName: string) => {
    try {
      const teams = await listTeams();
      const team = teams.find(t => t.name === teamName);
      if (!team) return;

      const statuses = await inferAgentStatuses(teamName, team);
      const statusMap = new Map(statuses.map(s => [s.agentName, s.status]));

      const overview: TeamOverview = {
        name: team.name,
        description: team.description,
        createdAt: team.createdAt,
        memberCount: team.members.length,
        members: team.members.map(m => ({
          ...m,
          status: statusMap.get(m.name) ?? ('unknown' as AgentStatus),
        })),
      };

      broadcast(wss, {
        type: 'team:updated',
        team: teamName,
        data: { team: overview },
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error broadcasting team update:', err);
    }
  });

  fileWatcher.on('task:updated', async (teamName: string, taskId: string) => {
    try {
      const tasks = await getTeamTasks(teamName);
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      broadcast(wss, {
        type: 'task:updated',
        team: teamName,
        data: { task },
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error broadcasting task update:', err);
    }
  });

  fileWatcher.on('task:created', async (teamName: string, taskId: string) => {
    try {
      const tasks = await getTeamTasks(teamName);
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      broadcast(wss, {
        type: 'task:created',
        team: teamName,
        data: { task },
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error broadcasting task created:', err);
    }
  });

  fileWatcher.on('message:new', async (teamName: string, agentName: string) => {
    try {
      const messages = await getAgentMessages(teamName, agentName);
      if (messages.length === 0) return;

      const latestMessage = messages[messages.length - 1];
      broadcast(wss, {
        type: 'message:new',
        team: teamName,
        data: { message: latestMessage },
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error broadcasting new message:', err);
    }
  });

  return wss;
}

function broadcast(wss: WebSocketServer, event: WSEvent): void {
  const data = JSON.stringify(event);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

async function buildSnapshot(): Promise<SnapshotData> {
  const teams = await listTeams();
  const overviews: TeamOverview[] = [];
  const tasks: Record<string, unknown[]> = {};
  const messages: Record<string, unknown[]> = {};

  for (const team of teams) {
    const statuses = await inferAgentStatuses(team.name, team);
    const statusMap = new Map(statuses.map(s => [s.agentName, s.status]));

    overviews.push({
      name: team.name,
      description: team.description,
      createdAt: team.createdAt,
      memberCount: team.members.length,
      members: team.members.map(m => ({
        ...m,
        status: statusMap.get(m.name) ?? ('unknown' as AgentStatus),
      })),
    });

    tasks[team.name] = await getTeamTasks(team.name);
    messages[team.name] = await getAllTeamMessages(team.name);
  }

  return { teams: overviews, tasks, messages } as SnapshotData;
}
