import { Router } from 'express';
import {
  getAllIntegrityChecks,
  getIntegrityChecksByEvidence,
  verifyIntegrity
} from '../controllers/integrityController.js';

const router = Router();

// POST /api/integrity/verify
router.post('/verify', verifyIntegrity);

// GET /api/integrity
router.get('/', getAllIntegrityChecks);

// GET /api/integrity/:evidenceId
router.get('/:evidenceId', getIntegrityChecksByEvidence);

export default router;
