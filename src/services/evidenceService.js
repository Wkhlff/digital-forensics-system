import Case from '../models/Case.js';
import CustodyLog from '../models/CustodyLog.js';
import Evidence from '../models/Evidence.js';
import IntegrityCheck from '../models/IntegrityCheck.js';
import Investigator from '../models/Investigator.js';
import { AppError } from '../utils/AppError.js';
import { findOrFail } from '../utils/findOrFail.js';

const NOT_FOUND = 'Barang bukti tidak ditemukan.';

// caseId dan collectedBy wajib merujuk ke data yang terdaftar.
async function validateRelations({ caseId, collectedBy }) {
  if (caseId) {
    await findOrFail(Case, caseId, 'Kasus pada caseId tidak ditemukan.');
  }
  if (collectedBy) {
    await findOrFail(Investigator, collectedBy, 'Investigator pada collectedBy tidak ditemukan.');
  }
}

async function countHistory(evidenceId) {
  const [custodyCount, integrityCount] = await Promise.all([
    CustodyLog.countDocuments({ evidenceId }),
    IntegrityCheck.countDocuments({ evidenceId })
  ]);
  return { custodyCount, integrityCount };
}

export const getAllEvidence = (filter, sort) => Evidence.find(filter).sort(sort);

export async function getEvidenceById(id) {
  const evidence = await findOrFail(Evidence, id, NOT_FOUND);
  return evidence.populate(['caseId', 'collectedBy']);
}

export async function createEvidence(data) {
  await validateRelations(data);
  return Evidence.create(data);
}

export async function updateEvidence(id, data) {
  const evidence = await findOrFail(Evidence, id, NOT_FOUND);
  await validateRelations(data);

  // Hash awal adalah acuan verifikasi integritas, sehingga dikunci setelah ada riwayat
  if (data.hashValue && data.hashValue !== evidence.hashValue) {
    const { custodyCount, integrityCount } = await countHistory(evidence._id);
    if (custodyCount > 0 || integrityCount > 0) {
      throw new AppError(
        'hashValue tidak dapat diubah karena barang bukti sudah memiliki riwayat Chain of Custody atau pemeriksaan integritas.',
        409
      );
    }
  }

  evidence.set(data);
  return evidence.save();
}

export async function deleteEvidence(id) {
  const evidence = await findOrFail(Evidence, id, NOT_FOUND);
  const { custodyCount, integrityCount } = await countHistory(evidence._id);

  if (custodyCount > 0 || integrityCount > 0) {
    throw new AppError(
      `Barang bukti tidak dapat dihapus karena sudah tercatat pada ${custodyCount} CustodyLog dan ${integrityCount} IntegrityCheck.`,
      409
    );
  }

  await evidence.deleteOne();
  return evidence;
}
