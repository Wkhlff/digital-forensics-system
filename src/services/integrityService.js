import Evidence from '../models/Evidence.js';
import IntegrityCheck from '../models/IntegrityCheck.js';
import { findOrFail } from '../utils/findOrFail.js';

const POPULATE = { path: 'evidenceId', select: 'evidenceId evidenceName fileName status' };

export async function verifyIntegrity({ evidenceId, currentHash }) {
  const evidence = await findOrFail(Evidence, evidenceId, 'Barang bukti pada evidenceId tidak ditemukan.');
  const originalHash = evidence.hashValue.toLowerCase();

  return IntegrityCheck.create({
    evidenceId: evidence._id,
    originalHash,
    currentHash,
    verificationStatus: originalHash === currentHash.toLowerCase() ? 'Match' : 'Mismatch'
  });
}

export const getAllIntegrityChecks = () =>
  IntegrityCheck.find().sort({ verificationDate: -1, _id: -1 }).populate(POPULATE);

export async function getIntegrityChecksByEvidence(evidenceId) {
  await findOrFail(Evidence, evidenceId, 'Barang bukti tidak ditemukan.');
  return IntegrityCheck.find({ evidenceId }).sort({ verificationDate: 1, _id: 1 }).populate(POPULATE);
}
