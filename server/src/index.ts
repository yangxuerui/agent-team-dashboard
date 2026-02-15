import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { PORT } from './config.js';
import teamsRouter from './routes/teams.js';
import tasksRouter from './routes/tasks.js';
import messagesRouter from './routes/messages.js';
import { FileWatcher } from './watchers/fileWatcher.js';
import { createWSNotifier } from './watchers/wsNotifier.js';

const app = express();
app.use(cors());
app.use(express.json());

// REST routes
app.use('/api/teams', teamsRouter);
app.use('/api/teams/:name/tasks', tasksRouter);
app.use('/api/teams/:name/messages', messagesRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve client static files (production)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

const server = createServer(app);

// File watcher
const fileWatcher = new FileWatcher();

// WebSocket
createWSNotifier(server, fileWatcher);

// Start
async function start() {
  await fileWatcher.start();
  console.log('File watchers started');

  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket available on ws://localhost:${PORT}/ws`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
