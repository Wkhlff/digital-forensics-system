import { Router } from 'express';
import {
  createCustodyLog,
  getAllCustodyLogs,
  getCustodyLogsByEvidence
} from '../controllers/custodyController.js';

const router = Router();

// Append-only audit log: sengaja tidak ada route PUT, PATCH, maupun DELETE.

// GET /api/custody?performedBy=<id>&sort=oldest
router.get('/', getAllCustodyLogs);

// GET /api/custody/:evidenceId
router.get('/:evidenceId', getCustodyLogsByEvidence);

// POST /api/custody
router.post('/', createCustodyLog);

export default router;
