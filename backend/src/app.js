import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assessmentsRouter from './routes/assessments.routes.js';
import authRouter from './routes/auth.routes.js';
import dietPlansRouter from './routes/diet-plans.routes.js';
import flowRouter from './routes/flow.routes.js';
import patientsRouter from './routes/patients.routes.js';
import { errorHandler } from './middleware/error-handler.js';

const app = express();
const appDirectory = path.dirname(fileURLToPath(import.meta.url));
const frontendDirectory = path.resolve(appDirectory, '../../frontend/dist');

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'compleat-api' });
});

app.use('/api/auth', authRouter);
app.use('/api/flows', flowRouter);
app.use('/api/patients', patientsRouter);
app.use('/api/assessments', assessmentsRouter);
app.use('/api/diet-plans', dietPlansRouter);

app.get('/', (_request, response) => response.redirect('/shared/login/'));
app.use(express.static(frontendDirectory));

app.use(errorHandler);

export default app;
