export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export type AuditEventType =
  | 'WEBHOOK_RECEIVED'
  | 'DEVIN_INITIATED'
  | 'DEVIN_STATUS_CHANGED'
  | 'GITHUB_COMMENT_POSTED'
  | 'DEVIN_COMPLETED'
  | 'DEVIN_FAILED'
  | 'ERROR';

export interface GitHubWebhookPayload {
  action: string;
  issue?: {
    number: number;
    title: string;
    body: string | null;
    html_url: string;
    labels: Array<{ name: string }>;
  };
  label?: {
    name: string;
  };
  repository?: {
    full_name: string;
    owner: { login: string };
    name: string;
  };
}

export interface DevinSession {
  session_id: string;
  url: string;
  status: string;
}

export interface DevinSessionStatus {
  session_id: string;
  status: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  structure?: any;
}
