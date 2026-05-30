import { Router } from 'express';
import { sql } from 'drizzle-orm';
import { db } from '../../db';
import { tasks, auditLogs } from '../../db/schema';

const r = Router();

r.get('/', (_req, res) => {
  const totalResult = db.select({ count: sql<number>`count(*)` }).from(tasks).get();
  const total = totalResult?.count ?? 0;

  const activeResult = db
    .select({ count: sql<number>`count(*)` })
    .from(tasks)
    .where(sql`${tasks.status} = 'in_progress'`)
    .get();
  const active = activeResult?.count ?? 0;

  const completedResult = db
    .select({ count: sql<number>`count(*)` })
    .from(tasks)
    .where(sql`${tasks.status} = 'completed'`)
    .get();
  const completed = completedResult?.count ?? 0;

  const failedResult = db
    .select({ count: sql<number>`count(*)` })
    .from(tasks)
    .where(sql`${tasks.status} = 'failed'`)
    .get();
  const failed = failedResult?.count ?? 0;

  // Average resolution time in minutes
  const avgTimeResult = db
    .select({
      avgSeconds: sql<number>`avg((strftime('%s', ${auditLogs.createdAt}) - strftime('%s', started.created_at)))`,
    })
    .from(auditLogs)
    .innerJoin(
      sql`${auditLogs} as started`,
      sql`${auditLogs.taskId} = started.task_id AND started.event_type = 'DEVIN_INITIATED'`
    )
    .where(sql`${auditLogs.eventType} = 'DEVIN_COMPLETED'`)
    .get();

  const avgMinutes = avgTimeResult?.avgSeconds
    ? Math.round(avgTimeResult.avgSeconds / 60)
    : 0;

  res.json({
    total,
    active,
    completed,
    failed,
    avgResolutionMinutes: avgMinutes,
  });
});

export { r as metricsRoutes };
