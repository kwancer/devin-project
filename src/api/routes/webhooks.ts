import { Router, Request, Response } from 'express';
import { githubService } from '../../services/github.service';
import { taskOrchestrator } from '../../services/taskOrchestrator';

const r = Router();

r.post('/github', async (req: Request, res: Response) => {
  const signature = req.headers['x-hub-signature-256'] as string | undefined;
  const payloadRaw = JSON.stringify(req.body);

  if (signature && !githubService.verifyWebhookSignature(payloadRaw, signature)) {
    res.status(401).json({ error: 'Invalid signature' });
    return;
  }

  const payload = githubService.parseWebhookPayload(req.body);
  if (!payload) {
    res.status(400).json({ error: 'Invalid payload' });
    return;
  }

  if (!githubService.shouldTriggerDevin(payload)) {
    res.status(200).json({ ignored: true, reason: 'Label does not match devin' });
    return;
  }

  const task = await taskOrchestrator.handleIssueLabeled(payload);

  res.status(201).json({
    success: true,
    taskId: task?.id,
    devinSessionId: task?.devinSessionId,
  });
});

export { r as webhookRoutes };
