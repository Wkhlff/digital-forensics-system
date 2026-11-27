import * as custodyService from '../services/custodyService.js';
import { parseObjectId } from '../validators/common.js';
import { parseCustodyQuery, validateCreateCustodyLog } from '../validators/custodyValidator.js';

export async function getAllCustodyLogs(req, res, next) {
  try {
    const { filter, sort } = parseCustodyQuery(req.query);
    const data = await custodyService.getAllCustodyLogs(filter, sort);

    res.status(200).json({
      success: true,
      message: 'Riwayat Chain of Custody berhasil diambil.',
      total: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustodyLogsByEvidence(req, res, next) {
  try {
    const evidenceId = parseObjectId(req.params.evidenceId, 'evidenceId');
    const data = await custodyService.getCustodyLogsByEvidence(evidenceId);

    res.status(200).json({
      success: true,
      message: 'Riwayat penanganan barang bukti berhasil diambil.',
      total: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function createCustodyLog(req, res, next) {
  try {
    const data = await custodyService.createCustodyLog(validateCreateCustodyLog(req.body));

    res.status(201).json({
      success: true,
      message: 'Riwayat Chain of Custody berhasil dicatat.',
      data
    });
  } catch (error) {
    next(error);
  }
}
