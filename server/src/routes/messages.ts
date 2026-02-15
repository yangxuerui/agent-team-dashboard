import { Router, type Request } from 'express';
import { getAllTeamMessages, getAgentMessages } from '../services/messageReader.js';
import type { MessageType } from '@agent-dash/shared';

const router = Router({ mergeParams: true });

router.get('/', async (req: Request<{ name: string }>, res) => {
  try {
    const teamName = req.params.name;
    const agentFilter = req.query.agent as string | undefined;
    const typeFilter = req.query.type as string | undefined;

    let messages;
    if (agentFilter) {
      messages = await getAgentMessages(teamName, agentFilter);
    } else {
      messages = await getAllTeamMessages(teamName);
    }

    if (typeFilter) {
      messages = messages.filter(m => m.type === (typeFilter as MessageType));
    }

    res.json(messages);
  } catch (err) {
    console.error('Error getting messages:', err);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

router.get('/:agent', async (req: Request<{ name: string; agent: string }>, res) => {
  try {
    const messages = await getAgentMessages(req.params.name, req.params.agent);
    res.json(messages);
  } catch (err) {
    console.error('Error getting agent messages:', err);
    res.status(500).json({ error: 'Failed to get agent messages' });
  }
});

export default router;
