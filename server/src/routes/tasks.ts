import { Router, type Request } from 'express';
import { getTeamTasks } from '../services/taskReader.js';

const router = Router({ mergeParams: true });

router.get('/', async (req: Request<{ name: string }>, res) => {
  try {
    const tasks = await getTeamTasks(req.params.name);
    res.json(tasks);
  } catch (err) {
    console.error('Error getting tasks:', err);
    res.status(500).json({ error: 'Failed to get tasks' });
  }
});

export default router;
