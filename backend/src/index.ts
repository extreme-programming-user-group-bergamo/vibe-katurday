import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { config } from './config';
import { testConnection } from './config/database';
import { errorHandler } from './middleware/error.middleware';
import { routes } from './routes';

async function bootstrap(): Promise<void> {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors({
    origin: config.env === 'production' 
      ? ['https://granapay.app'] 
      : ['http://localhost:4200'],
    credentials: true,
  }));

  // Parsing middleware
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true }));

  // Logging
  if (config.env !== 'test') {
    app.use(morgan('dev'));
  }

  // Health check
  app.get('/health', (_, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API routes
  app.use('/api', routes);

  // Error handling
  app.use(errorHandler);

  // Test database connection
  await testConnection();

  // Start server
  app.listen(config.port, () => {
    console.log(`🚀 Server running on http://localhost:${config.port}`);
    console.log(`📍 Environment: ${config.env}`);
  });
}

bootstrap().catch(console.error);
