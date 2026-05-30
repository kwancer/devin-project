import { Router } from 'express';
import { eq, desc } from 'drizzle-orm';
import { db } from '../../db';
import { tasks, auditLogs } from '../../db/schema';
import { devinService } from '../../services/devin.service';

const r = Router();

r.get('/', (_req, res) => {
  const allTasks = db
    .select()
    .from(tasks)
    .orderBy(desc(tasks.createdAt))
    .all();

  res.json({ tasks: allTasks });
});

r.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid task ID' });
    return;
  }

  const task = db.select().from(tasks).where(eq(tasks.id, id)).get();
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const logs = db
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.taskId, id))
    .orderBy(auditLogs.createdAt)
    .all();

  res.json({ task, logs });
});

r.get('/:id/messages', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid task ID' });
    return;
  }

  const task = db.select().from(tasks).where(eq(tasks.id, id)).get();
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  if (!task.devinSessionId) {
    res.status(404).json({ error: 'No Devin session for this task' });
    return;
  }

  try {
    const messages = await devinService.getSessionMessages(task.devinSessionId);
    res.json({ messages });
  } catch (err) {
    console.error(`[API] Error fetching messages for task ${id}:`, err);
    res.status(500).json({ error: 'Failed to fetch Devin messages' });
  }
});

export { r as taskRoutes };
