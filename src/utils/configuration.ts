import 'dotenv/config';
import { z } from 'zod';

const SIMULATE = process.env.SIMULATE_DEVIN === 'true';

const zodConfiguration = z.object({
  environment: z.enum(['development', 'test', 'production']),
  port: z.number().default(4242),
  devinApiKey: z.string().default(''),
  devinOrgId: z.string().default(''),
  githubWebhookSecret: z.string().optional(),
  githubToken: z.string().default(''),
  githubRepoOwner: z.string().default(''),
  githubRepoName: z.string().default(''),
  databaseUrl: z.string().default('file:./data/app.db'),
  devinPollIntervalMs: z.number().default(30000),
  simulateDevin: z.boolean().default(false),
});

export type Configuration = z.infer<typeof zodConfiguration>;

export const configuration = zodConfiguration.parse({
  environment: process.env.NODE_ENV || 'development',
  port: process.env.PORT ? parseInt(process.env.PORT) : 4242,
  devinApiKey: process.env.DEVIN_API_KEY || '',
  devinOrgId: process.env.DEVIN_ORG_ID || '',
  githubWebhookSecret: process.env.GITHUB_WEBHOOK_SECRET,
  githubToken: process.env.GITHUB_TOKEN || '',
  githubRepoOwner: process.env.GITHUB_REPO_OWNER || '',
  githubRepoName: process.env.GITHUB_REPO_NAME || '',
  databaseUrl: process.env.DATABASE_URL || 'file:./data/app.db',
  devinPollIntervalMs: process.env.DEVIN_POLL_INTERVAL_MS
    ? parseInt(process.env.DEVIN_POLL_INTERVAL_MS)
    : 30000,
  simulateDevin: SIMULATE,
});
