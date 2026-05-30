import { eq } from 'drizzle-orm';
import { db } from '../db';
import { tasks, auditLogs, type Task } from '../db/schema';
import { devinService } from './devin.service';
import { githubService } from './github.service';
import { GitHubWebhookPayload } from '../types';

class TaskOrchestrator {
  async handleIssueLabeled(payload: GitHubWebhookPayload): Promise<Task | null> {
    if (!payload.issue) return null;
    return this.handleRawIssue({
      number: payload.issue.number,
      title: payload.issue.title,
      body: payload.issue.body,
      html_url: payload.issue.html_url,
    });
  }

  async handleRawIssue(issue: {
    number: number;
    title: string;
    body: string | null;
    html_url: string;
  }): Promise<Task | null> {

    // Idempotency: check if task already exists for this issue
    const existing = db
      .select()
      .from(tasks)
      .where(eq(tasks.githubIssueNumber, issue.number))
      .all();

    if (existing.length > 0) {
      // Already tracking this issue
      return existing[0]!;
    }

    // 1. Create task
    const inserted = db
      .insert(tasks)
      .values({
        githubIssueNumber: issue.number,
        githubIssueUrl: issue.html_url,
        githubIssueTitle: issue.title,
        status: 'pending',
      })
      .returning()
      .all();
    const task = inserted[0];

    // 2. Log trigger received
    db.insert(auditLogs).values({
      taskId: task.id,
      eventType: 'WEBHOOK_RECEIVED',
      details: JSON.stringify({
        source: 'github_poller',
        label: 'devin',
        issueTitle: issue.title,
      }),
    }).run();

    // 3. Create Devin session
    const prompt = this.buildPrompt(issue);
    const session = await devinService.createSession({ prompt });

    // 4. Update task with Devin session info
    db.update(tasks)
      .set({
        devinSessionId: session.session_id,
        devinSessionUrl: session.url,
        status: 'in_progress',
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, task.id))
      .run();

    // 5. Log Devin initiated
    db.insert(auditLogs).values({
      taskId: task.id,
      eventType: 'DEVIN_INITIATED',
      details: JSON.stringify({
        sessionId: session.session_id,
        sessionUrl: session.url,
        initialStatus: session.status,
      }),
    }).run();

    // 6. Post GitHub comment
    const commentBody = `🤖 **Devin Automation Engaged**\n\nA Devin session has been started to address this issue.\n\n🔗 [View Devin Session](${session.url})\n\nStatus: In progress...`;
    const commentUrl = await githubService.postIssueComment(issue.number, commentBody);

    // 7. Log GitHub comment posted
    db.insert(auditLogs).values({
      taskId: task.id,
      eventType: 'GITHUB_COMMENT_POSTED',
      details: JSON.stringify({ commentUrl, type: 'initiated' }),
    }).run();

    return task;
  }

  async handleDevinPoll(task: Task): Promise<void> {
    if (!task.devinSessionId) return;

    const session = await devinService.getSession(task.devinSessionId);
    const previousLogs = db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.taskId, task.id))
      .all();

    const lastStatusLog = [...previousLogs]
      .reverse()
      .find((l) => l.eventType === 'DEVIN_STATUS_CHANGED' || l.eventType === 'DEVIN_INITIATED');

    const previousStatus = lastStatusLog
      ? JSON.parse(lastStatusLog.details || '{}').status
      : null;

    if (session.status !== previousStatus) {
      // Status changed — log it
      db.insert(auditLogs).values({
        taskId: task.id,
        eventType: 'DEVIN_STATUS_CHANGED',
        details: JSON.stringify({ status: session.status }),
      }).run();

      // Check for terminal states
      const terminalStatuses = ['exit', 'error', 'suspended'];
      if (terminalStatuses.includes(session.status)) {
        const isFailed = session.status === 'error';
        const eventType = isFailed ? 'DEVIN_FAILED' : 'DEVIN_COMPLETED';

        db.insert(auditLogs).values({
          taskId: task.id,
          eventType,
          details: JSON.stringify({ status: session.status, structure: session.structure }),
        }).run();

        db.update(tasks)
          .set({
            status: isFailed ? 'failed' : 'completed',
            updatedAt: new Date(),
          })
          .where(eq(tasks.id, task.id))
          .run();

        // Post final GitHub comment
        const commentBody = isFailed
          ? `❌ **Devin Session Failed**\n\nThe Devin session encountered an error.\n\n🔗 [View Session for Details](${task.devinSessionUrl})`
          : `✅ **Devin Session Completed**\n\nThe Devin session has finished. Check the session for the resulting pull request or changes.\n\n🔗 [View Session](${task.devinSessionUrl})`;

        const commentUrl = await githubService.postIssueComment(task.githubIssueNumber, commentBody);

        db.insert(auditLogs).values({
          taskId: task.id,
          eventType: 'GITHUB_COMMENT_POSTED',
          details: JSON.stringify({ commentUrl, type: isFailed ? 'failed' : 'completed' }),
        }).run();
      } else {
        // Non-terminal status change — just update task status
        db.update(tasks)
          .set({ status: 'in_progress', updatedAt: new Date() })
          .where(eq(tasks.id, task.id))
          .run();
      }
    }
  }

  private buildPrompt(issue: { number: number; title: string; body: string | null }): string {
    const repoUrl = `https://github.com/${process.env.GITHUB_REPO_OWNER}/${process.env.GITHUB_REPO_NAME}`;
    return `Fix the GitHub issue in the repository ${repoUrl}.

Issue #${issue.number}: ${issue.title}

${issue.body || 'No description provided.'}

Instructions:
1. Clone the repository
2. Create a new branch for the fix
3. Search the codebase for the relevant code
4. Implement the fix with appropriate tests if applicable
5. Run the test suite to verify nothing is broken
6. Open a pull request that references this issue

Be thorough and follow existing code style.`;
  }
}

export const taskOrchestrator = new TaskOrchestrator();
