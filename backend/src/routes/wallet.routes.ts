import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All wallet routes require authentication
router.use(authenticate);

// TODO: Implement in Phase 2
router.get('/balance', (req, res) => {
  res.status(501).json({ message: 'Not implemented' });
});

router.get('/transactions', (req, res) => {
  res.status(501).json({ message: 'Not implemented' });
});

export default router;
