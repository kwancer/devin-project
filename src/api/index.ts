import { Router } from 'express';
import { webhookRoutes } from './routes/webhooks';
import { taskRoutes } from './routes/tasks';
import { metricsRoutes } from './routes/metrics';
import { simulateRoutes } from './routes/simulate';

const r = Router();

r.get('/', (_req, res) => {
  res.json({
    msg: 'Devin Automation API',
    version: '1.0.0',
    endpoints: {
      webhooks: '/api/webhooks',
      tasks: '/api/tasks',
      metrics: '/api/metrics',
      simulate: '/api/simulate/trigger',
    },
  });
});

r.use('/webhooks', webhookRoutes);
r.use('/tasks', taskRoutes);
r.use('/metrics', metricsRoutes);
r.use('/simulate', simulateRoutes);

export { r as apiRoutes };
