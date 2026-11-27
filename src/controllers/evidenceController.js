import * as evidenceService from '../services/evidenceService.js';
import { parseObjectId } from '../validators/common.js';
import {
  parseEvidenceQuery,
  validateCreateEvidence,
  validateUpdateEvidence
} from '../validators/evidenceValidator.js';

export async function getAllEvidence(req, res, next) {
  try {
    const { filter, sort } = parseEvidenceQuery(req.query);
    const data = await evidenceService.getAllEvidence(filter, sort);

    res.status(200).json({
      success: true,
      message: 'Daftar barang bukti berhasil diambil.',
      total: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function getEvidenceById(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await evidenceService.getEvidenceById(id);

    res.status(200).json({
      success: true,
      message: 'Detail barang bukti berhasil diambil.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function createEvidence(req, res, next) {
  try {
    const data = await evidenceService.createEvidence(validateCreateEvidence(req.body));

    res.status(201).json({
      success: true,
      message: 'Barang bukti berhasil ditambahkan.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function replaceEvidence(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await evidenceService.updateEvidence(id, validateCreateEvidence(req.body));

    res.status(200).json({
      success: true,
      message: 'Barang bukti berhasil diperbarui.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function updateEvidence(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await evidenceService.updateEvidence(id, validateUpdateEvidence(req.body));

    res.status(200).json({
      success: true,
      message: 'Barang bukti berhasil diperbarui.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteEvidence(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await evidenceService.deleteEvidence(id);

    res.status(200).json({
      success: true,
      message: 'Barang bukti berhasil dihapus.',
      data
    });
  } catch (error) {
    next(error);
  }
}
