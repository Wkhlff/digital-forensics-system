import { Router } from 'express';
import {
  createCase,
  deleteCase,
  getAllCases,
  getCaseById,
  replaceCase,
  updateCase
} from '../controllers/caseController.js';

const router = Router();

// GET /api/cases
router.get('/', getAllCases);

// GET /api/cases/:id
router.get('/:id', getCaseById);

// POST /api/cases
router.post('/', createCase);

// PUT /api/cases/:id (mengganti data; seluruh field wajib harus dikirim)
router.put('/:id', replaceCase);

// PATCH /api/cases/:id (mengubah sebagian field)
router.patch('/:id', updateCase);

// DELETE /api/cases/:id
router.delete('/:id', deleteCase);

export default router;
