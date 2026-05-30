import cron from 'node-cron';
import { eq } from 'drizzle-orm';
import { Octokit } from 'octokit';
import { db } from '../db';
import { tasks } from '../db/schema';
import { taskOrchestrator } from '../services/taskOrchestrator';
import { configuration } from '../utils/configuration';

const octokit = new Octokit({ auth: configuration.githubToken });

export function startGitHubPoller(): void {
  // Poll every 60 seconds
  cron.schedule('*/60 * * * * *', async () => {
    try {
      const { data: issues } = await octokit.rest.issues.listForRepo({
        owner: configuration.githubRepoOwner,
        repo: configuration.githubRepoName,
        labels: 'devin',
        state: 'open',
        per_page: 10,
      });

      if (issues.length === 0) return;

      console.log(`[GitHub Poller] Found ${issues.length} issue(s) labeled devin`);

      for (const issue of issues) {
        // Check if we already have a task for this issue
        const existing = db
          .select()
          .from(tasks)
          .where(eq(tasks.githubIssueNumber, issue.number))
          .all();

        if (existing.length > 0) {
          continue; // Already tracking
        }

        console.log(`[GitHub Poller] New issue #${issue.number} — triggering Devin`);

        await taskOrchestrator.handleRawIssue({
          number: issue.number,
          title: issue.title,
          body: issue.body,
          html_url: issue.html_url,
        });
      }
    } catch (err) {
      console.error('[GitHub Poller] Error:', err);
    }
  });

  console.log('[GitHub Poller] Started — checking every 60s');
}
