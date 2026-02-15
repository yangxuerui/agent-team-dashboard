import { Router } from 'express';
import { listTeams, getTeam } from '../services/teamReader.js';
import { inferAgentStatuses } from '../services/statusInferrer.js';
import type { TeamOverview, AgentStatus } from '@agent-dash/shared';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const teams = await listTeams();
    const overviews: TeamOverview[] = [];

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
    }

    res.json(overviews);
  } catch (err) {
    console.error('Error listing teams:', err);
    res.status(500).json({ error: 'Failed to list teams' });
  }
});

router.get('/:name', async (req, res) => {
  try {
    const team = await getTeam(req.params.name);
    if (!team) {
      res.status(404).json({ error: 'Team not found' });
      return;
    }

    const statuses = await inferAgentStatuses(team.name, team);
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

    res.json(overview);
  } catch (err) {
    console.error('Error getting team:', err);
    res.status(500).json({ error: 'Failed to get team' });
  }
});

export default router;
