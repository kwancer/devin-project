import axios, { AxiosInstance } from 'axios';
import { configuration } from '../utils/configuration';

const SIMULATE = process.env.SIMULATE_DEVIN === 'true';

// Simulation state
const simulatedSessions = new Map<string, { createdAt: number; status: string }>();

export interface CreateSessionInput {
  prompt: string;
}

export interface DevinSessionResponse {
  session_id: string;
  url: string;
  status: string;
}

export interface DevinSessionDetail {
  session_id: string;
  status: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  structure?: any;
}

export interface DevinMessageItem {
  event_id?: string;
  source: string;
  message: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata?: any;
}

class DevinService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: 'https://api.devin.ai/v3',
      headers: {
        Authorization: `Bearer ${configuration.devinApiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  async createSession(input: CreateSessionInput): Promise<DevinSessionResponse> {
    if (SIMULATE) {
      const sessionId = `sim-${Date.now()}`;
      simulatedSessions.set(sessionId, { createdAt: Date.now(), status: 'running' });
      console.log(`[SIMULATE] Created Devin session: ${sessionId}`);
      return {
        session_id: sessionId,
        url: `https://app.devin.ai/sessions/${sessionId}`,
        status: 'running',
      };
    }

    const { data } = await this.client.post<DevinSessionResponse>(
      `/organizations/${configuration.devinOrgId}/sessions`,
      { prompt: input.prompt }
    );
    return data;
  }

  async getSession(sessionId: string): Promise<DevinSessionDetail> {
    if (SIMULATE) {
      const sim = simulatedSessions.get(sessionId);
      if (!sim) return { session_id: sessionId, status: 'exit' };

      const elapsed = Date.now() - sim.createdAt;
      // Cycle through statuses: running (0-30s) -> waiting (30-60s) -> exit (60s+)
      if (elapsed < 30000) sim.status = 'running';
      else if (elapsed < 60000) sim.status = 'waiting';
      else sim.status = 'exit';

      console.log(`[SIMULATE] Session ${sessionId} status: ${sim.status} (${Math.round(elapsed / 1000)}s elapsed)`);
      return { session_id: sessionId, status: sim.status };
    }

    const { data } = await this.client.get<DevinSessionDetail>(
      `/organizations/${configuration.devinOrgId}/sessions/${sessionId}`
    );
    return data;
  }

  async getSessionMessages(sessionId: string): Promise<DevinMessageItem[]> {
    if (SIMULATE) {
      const sim = simulatedSessions.get(sessionId);
      const elapsed = sim ? Date.now() - sim.createdAt : 0;
      const messages: DevinMessageItem[] = [
        { source: 'user', message: 'Fix the GitHub issue: Upgrade Flask dependency' },
        { source: 'assistant', message: 'I\'ll start by cloning the repository and examining the current Flask version.' },
      ];
      if (elapsed > 15000) {
        messages.push({ source: 'assistant', message: 'Found Flask==2.2.5 in requirements/base.txt. Checking compatibility with 2.3.x...' });
      }
      if (elapsed > 35000) {
        messages.push({ source: 'assistant', message: 'Updated Flask to 2.3.3 and ran the test suite. 47/48 tests pass — one flaky test unrelated to the change.' });
      }
      if (elapsed > 55000) {
        messages.push({ source: 'assistant', message: 'Opened PR #123 with the fix. All checks passing. ✅' });
      }
      return messages;
    }

    const { data } = await this.client.get<unknown>(
      `/organizations/${configuration.devinOrgId}/sessions/${sessionId}/messages`
    );
    console.log('[DevinService] Messages raw response:', JSON.stringify(data).substring(0, 500));
    if (Array.isArray(data)) return data as DevinMessageItem[];
    if (data && typeof data === 'object') {
      const d = data as Record<string, unknown>;
      if (Array.isArray(d.messages)) return d.messages as DevinMessageItem[];
      if (Array.isArray(d.items)) return d.items as DevinMessageItem[];
    }
    return [];
  }

  async getUsageMetrics(timeBefore?: number, timeAfter?: number) {
    if (SIMULATE) {
      return {
        sessions_count: 5,
        searches_count: 12,
        prs_created_count: 3,
        prs_merged_count: 2,
      };
    }

    const params: Record<string, number> = {};
    if (timeBefore) params.time_before = timeBefore;
    if (timeAfter) params.time_after = timeAfter;

    const { data } = await this.client.get('/enterprise/metrics/usage', { params });
    return data;
  }
}

export const devinService = new DevinService();
