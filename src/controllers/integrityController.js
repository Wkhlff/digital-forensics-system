import * as integrityService from '../services/integrityService.js';
import { parseObjectId } from '../validators/common.js';
import { validateVerifyIntegrity } from '../validators/integrityValidator.js';

export async function verifyIntegrity(req, res, next) {
  try {
    const data = await integrityService.verifyIntegrity(validateVerifyIntegrity(req.body));

    res.status(201).json({
      success: true,
      message: 'Pemeriksaan integritas selesai.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllIntegrityChecks(req, res, next) {
  try {
    const data = await integrityService.getAllIntegrityChecks();

    res.status(200).json({
      success: true,
      message: 'Hasil pemeriksaan integritas berhasil diambil.',
      total: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function getIntegrityChecksByEvidence(req, res, next) {
  try {
    const evidenceId = parseObjectId(req.params.evidenceId, 'evidenceId');
    const data = await integrityService.getIntegrityChecksByEvidence(evidenceId);

    res.status(200).json({
      success: true,
      message: 'Riwayat integritas barang bukti berhasil diambil.',
      total: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
}
