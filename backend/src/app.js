import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import authRouter from './routes/auth.routes.js';
import flowRouter from './routes/flow.routes.js';
import patientsRouter from './routes/patients.routes.js';
import { errorHandler } from './middleware/error-handler.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'compleat-api' });
});

app.use('/api/auth', authRouter);
app.use('/api/flows', flowRouter);
app.use('/api/patients', patientsRouter);

app.use(errorHandler);

export default app;
