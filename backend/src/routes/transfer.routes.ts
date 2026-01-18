import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All transfer routes require authentication
router.use(authenticate);

// TODO: Implement in Phase 2
router.post('/', (req, res) => {
  res.status(501).json({ message: 'Not implemented' });
});

export default router;
