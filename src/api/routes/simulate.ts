import { Router } from 'express';
import { taskOrchestrator } from '../../services/taskOrchestrator';

const r = Router();

r.post('/trigger', async (_req, res) => {
  if (process.env.SIMULATE_DEVIN !== 'true') {
    res.status(400).json({ error: 'SIMULATE_DEVIN must be set to true' });
    return;
  }

  const fakeIssue = {
    number: 99999,
    title: '[SIMULATED] Tab rename uses native browser prompt() instead of modal dialog',
    body: 'This is a simulated issue for testing purposes. No real GitHub issue exists.',
    html_url: `https://github.com/${process.env.GITHUB_REPO_OWNER || 'demo'}/${process.env.GITHUB_REPO_NAME || 'superset'}/issues/99999`,
  };

  const task = await taskOrchestrator.handleRawIssue(fakeIssue);

  res.status(201).json({
    success: true,
    simulated: true,
    taskId: task?.id,
    devinSessionId: task?.devinSessionId,
    message: 'Simulated task created. Watch the dashboard for status updates.',
  });
});

export { r as simulateRoutes };
