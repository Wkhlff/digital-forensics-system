import { Router } from 'express';
import {
  createEvidence,
  deleteEvidence,
  getAllEvidence,
  getEvidenceById,
  replaceEvidence,
  updateEvidence
} from '../controllers/evidenceController.js';

const router = Router();

// GET /api/evidence
router.get('/', getAllEvidence);

// GET /api/evidence/:id
router.get('/:id', getEvidenceById);

// POST /api/evidence
router.post('/', createEvidence);

// PUT /api/evidence/:id (mengganti data; seluruh field wajib harus dikirim)
router.put('/:id', replaceEvidence);

// PATCH /api/evidence/:id (mengubah sebagian field)
router.patch('/:id', updateEvidence);

// DELETE /api/evidence/:id
router.delete('/:id', deleteEvidence);

export default router;
