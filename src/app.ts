import 'express-async-errors';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { apiRoutes } from './api';
import { NotFoundError } from './utils/notFoundError';
import { ExpressErrorHandler } from './utils/ExpressErrorHandler';

const app = express();

app.use(morgan('dev'));
app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);

// Serve Vue dashboard static files
app.use(express.static(path.join(__dirname, 'public')));

// SPA catch-all
app.get('*', (_req, res) => {
  const indexPath = path.join(__dirname, 'public', 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).json({ error: 'Dashboard not built. Run dashboard build.' });
    }
  });
});

app.all('*', NotFoundError);
app.use(ExpressErrorHandler);

export { app };
