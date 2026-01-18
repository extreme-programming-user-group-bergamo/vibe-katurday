import { Router } from 'express';
import authRoutes from './auth.routes';
import walletRoutes from './wallet.routes';
import transferRoutes from './transfer.routes';

export const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/wallet', walletRoutes);
routes.use('/transfers', transferRoutes);

// API version info
routes.get('/', (_, res) => {
  res.json({
    name: 'GranaPay API',
    version: '1.0.0',
    status: 'operational',
  });
});
