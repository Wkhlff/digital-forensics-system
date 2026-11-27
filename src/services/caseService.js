import Case from '../models/Case.js';
import Evidence from '../models/Evidence.js';
import Investigator from '../models/Investigator.js';
import { AppError } from '../utils/AppError.js';
import { findOrFail } from '../utils/findOrFail.js';

const NOT_FOUND = 'Kasus tidak ditemukan.';

async function validateRelations({ investigatorId }) {
  // investigatorId opsional; null berarti melepas penugasan
  if (investigatorId) {
    await findOrFail(Investigator, investigatorId, 'Investigator pada investigatorId tidak ditemukan.');
  }
}

export const getAllCases = (filter, sort) => Case.find(filter).sort(sort);

export async function getCaseById(id) {
  const caseDocument = await findOrFail(Case, id, NOT_FOUND);
  return caseDocument.populate('investigatorId');
}

export async function createCase(data) {
  await validateRelations(data);
  return Case.create(data);
}

/** Dipakai oleh PUT dan PATCH; perbedaannya ada pada validator. */
export async function updateCase(id, data) {
  const caseDocument = await findOrFail(Case, id, NOT_FOUND);
  await validateRelations(data);
  caseDocument.set(data);
  return caseDocument.save();
}

export async function deleteCase(id) {
  const caseDocument = await findOrFail(Case, id, NOT_FOUND);
  const evidenceCount = await Evidence.countDocuments({ caseId: caseDocument._id });

  if (evidenceCount > 0) {
    throw new AppError(
      `Kasus tidak dapat dihapus karena masih memiliki ${evidenceCount} barang bukti terkait.`,
      409
    );
  }

  await caseDocument.deleteOne();
  return caseDocument;
}
