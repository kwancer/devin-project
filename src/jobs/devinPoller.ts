import cron from 'node-cron';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { tasks } from '../db/schema';
import { taskOrchestrator } from '../services/taskOrchestrator';
import { configuration } from '../utils/configuration';

export function startDevinPoller(): void {
  const intervalSeconds = Math.round(configuration.devinPollIntervalMs / 1000);
  const cronExpression = `*/${intervalSeconds} * * * * *`;

  cron.schedule(cronExpression, async () => {
    try {
      const activeTasks = db
        .select()
        .from(tasks)
        .where(eq(tasks.status, 'in_progress'))
        .all();

      if (activeTasks.length === 0) return;

      console.log(`[Poller] Checking ${activeTasks.length} active Devin session(s)...`);

      for (const task of activeTasks) {
        try {
          await taskOrchestrator.handleDevinPoll(task);
        } catch (err) {
          console.error(`[Poller] Error polling task ${task.id}:`, err);
        }
      }
    } catch (err) {
      console.error('[Poller] Error in poll cycle:', err);
    }
  });

  console.log(`[Poller] Started — polling every ${intervalSeconds}s`);
}
