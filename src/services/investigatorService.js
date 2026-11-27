import Case from '../models/Case.js';
import CustodyLog from '../models/CustodyLog.js';
import Evidence from '../models/Evidence.js';
import Investigator from '../models/Investigator.js';
import { AppError } from '../utils/AppError.js';
import { findOrFail } from '../utils/findOrFail.js';

const NOT_FOUND = 'Investigator tidak ditemukan.';

export const getAllInvestigators = (filter, sort) => Investigator.find(filter).sort(sort);

export const getInvestigatorById = (id) => findOrFail(Investigator, id, NOT_FOUND);

export const createInvestigator = (data) => Investigator.create(data);

export async function updateInvestigator(id, data) {
  const investigator = await findOrFail(Investigator, id, NOT_FOUND);
  investigator.set(data);
  return investigator.save();
}

export async function deleteInvestigator(id) {
  const investigator = await findOrFail(Investigator, id, NOT_FOUND);
  const [caseCount, evidenceCount, custodyCount] = await Promise.all([
    Case.countDocuments({ investigatorId: investigator._id }),
    Evidence.countDocuments({ collectedBy: investigator._id }),
    CustodyLog.countDocuments({ performedBy: investigator._id })
  ]);

  if (caseCount > 0 || evidenceCount > 0 || custodyCount > 0) {
    throw new AppError(
      `Investigator tidak dapat dihapus karena masih terhubung dengan ${caseCount} Case, ${evidenceCount} Evidence, dan ${custodyCount} CustodyLog. Ubah status menjadi Inactive jika sudah tidak bertugas.`,
      409
    );
  }

  await investigator.deleteOne();
  return investigator;
}
