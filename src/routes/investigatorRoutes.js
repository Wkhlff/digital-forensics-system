import { Router } from 'express';
import {
  createInvestigator,
  deleteInvestigator,
  getAllInvestigators,
  getInvestigatorById,
  replaceInvestigator,
  updateInvestigator
} from '../controllers/investigatorController.js';

const router = Router();

// GET /api/investigators
router.get('/', getAllInvestigators);

// GET /api/investigators/:id
router.get('/:id', getInvestigatorById);

// POST /api/investigators
router.post('/', createInvestigator);

// PUT /api/investigators/:id (mengganti data; seluruh field wajib harus dikirim)
router.put('/:id', replaceInvestigator);

// PATCH /api/investigators/:id (mengubah sebagian field)
router.patch('/:id', updateInvestigator);

// DELETE /api/investigators/:id
router.delete('/:id', deleteInvestigator);

export default router;
