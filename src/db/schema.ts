import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';

export const tasks = sqliteTable('tasks', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  githubIssueNumber: integer('github_issue_number').notNull(),
  githubIssueUrl: text('github_issue_url').notNull(),
  githubIssueTitle: text('github_issue_title'),
  devinSessionId: text('devin_session_id'),
  devinSessionUrl: text('devin_session_url'),
  status: text('status', { enum: ['pending', 'in_progress', 'completed', 'failed'] })
    .notNull()
    .default('pending'),
  prUrl: text('pr_url'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const auditLogs = sqliteTable('audit_logs', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  taskId: integer('task_id')
    .notNull()
    .references(() => tasks.id),
  eventType: text('event_type', {
    enum: [
      'WEBHOOK_RECEIVED',
      'DEVIN_INITIATED',
      'DEVIN_STATUS_CHANGED',
      'GITHUB_COMMENT_POSTED',
      'DEVIN_COMPLETED',
      'DEVIN_FAILED',
      'ERROR',
    ],
  }).notNull(),
  details: text('details'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;
