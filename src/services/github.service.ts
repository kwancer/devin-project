import { Octokit } from 'octokit';
import { createHmac } from 'crypto';
import { configuration } from '../utils/configuration';
import { GitHubWebhookPayload } from '../types';

const SIMULATE = process.env.SIMULATE_DEVIN === 'true';

class GitHubService {
  private octokit: Octokit;

  constructor() {
    this.octokit = new Octokit({ auth: configuration.githubToken });
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    if (!configuration.githubWebhookSecret) return true;
    const hmac = createHmac('sha256', configuration.githubWebhookSecret);
    hmac.update(payload);
    const digest = `sha256=${hmac.digest('hex')}`;
    try {
      return timingSafeEqual(digest, signature);
    } catch {
      return false;
    }
  }

  async postIssueComment(issueNumber: number, body: string): Promise<string | undefined> {
    if (SIMULATE) {
      console.log(`[SIMULATE] Would post GitHub comment on issue #${issueNumber}:`);
      console.log(body.substring(0, 200) + '...');
      return `https://github.com/${configuration.githubRepoOwner}/${configuration.githubRepoName}/issues/${issueNumber}#simulated-comment`;
    }

    const { data } = await this.octokit.rest.issues.createComment({
      owner: configuration.githubRepoOwner,
      repo: configuration.githubRepoName,
      issue_number: issueNumber,
      body,
    });
    return data.html_url;
  }

  parseWebhookPayload(body: unknown): GitHubWebhookPayload | null {
    if (!body || typeof body !== 'object') return null;
    const payload = body as GitHubWebhookPayload;
    if (!payload.action || !payload.issue) return null;
    return payload;
  }

  shouldTriggerDevin(payload: GitHubWebhookPayload): boolean {
    if (payload.action !== 'labeled') return false;
    if (!payload.label) return false;
    return payload.label.name === 'devin';
  }
}

function timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return bufA.equals(bufB);
}

export const githubService = new GitHubService();
