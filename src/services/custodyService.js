import CustodyLog from '../models/CustodyLog.js';
import Evidence from '../models/Evidence.js';
import Investigator from '../models/Investigator.js';
import { findOrFail } from '../utils/findOrFail.js';

const POPULATE = [
  { path: 'evidenceId', select: 'evidenceId evidenceName evidenceType status' },
  { path: 'performedBy', select: 'investigatorId name role department' }
];

export const getAllCustodyLogs = (filter, sort) =>
  CustodyLog.find(filter).sort(sort).populate(POPULATE);

export async function getCustodyLogsByEvidence(evidenceId) {
  await findOrFail(Evidence, evidenceId, 'Barang bukti tidak ditemukan.');
  // Kronologis: dari kejadian paling lama ke paling baru
  return CustodyLog.find({ evidenceId }).sort({ timestamp: 1, _id: 1 }).populate(POPULATE);
}

export async function createCustodyLog(data) {
  await findOrFail(Evidence, data.evidenceId, 'Barang bukti pada evidenceId tidak ditemukan.');
  await findOrFail(Investigator, data.performedBy, 'Investigator pada performedBy tidak ditemukan.');
  return CustodyLog.create(data);
}
