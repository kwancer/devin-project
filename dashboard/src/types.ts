// Local type definitions for the dashboard
// These mirror the backend schema so the dashboard can build independently

export interface Task {
  id: number;
  githubIssueNumber: number;
  githubIssueUrl: string;
  githubIssueTitle: string | null;
  devinSessionId: string | null;
  devinSessionUrl: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  prUrl: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface AuditLog {
  id: number;
  taskId: number;
  eventType: string;
  details: string | null;
  createdAt: string | Date;
}

export interface DevinMessageItem {
  source: string;
  message: string;
}
