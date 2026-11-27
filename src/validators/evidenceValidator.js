import { AppError } from '../utils/AppError.js';
import { EVIDENCE_STATUSES, EVIDENCE_TYPES } from '../utils/constants.js';
import {
  byteSize,
  contains,
  isoDate,
  objectId,
  oneOf,
  parseObjectId,
  queryOption,
  queryText,
  sha256,
  text,
  validateBody
} from './common.js';

const rules = {
  evidenceId: text({ required: true, max: 50 }),
  caseId: objectId({ required: true }),
  evidenceName: text({ required: true }),
  evidenceType: oneOf(EVIDENCE_TYPES, { required: true }),
  fileName: text({ required: true, max: 255 }),
  fileSize: byteSize({ nullable: true }),
  hashValue: sha256({ required: true }),
  collectedBy: objectId({ required: true }),
  collectionDate: isoDate(),
  status: oneOf(EVIDENCE_STATUSES)
};

export const validateCreateEvidence = (body) =>
  validateBody(body, rules, { label: 'data barang bukti' });

export const validateUpdateEvidence = (body) =>
  validateBody(body, rules, { partial: true, label: 'data barang bukti' });

export function parseEvidenceQuery(query) {
  const filter = {};
  const search = queryText(query, 'search') ?? queryText(query, 'q');
  const status = queryOption(query, 'status', EVIDENCE_STATUSES);
  const type = queryOption(query, 'type', EVIDENCE_TYPES);
  const evidenceType = queryOption(query, 'evidenceType', EVIDENCE_TYPES);
  const caseId = queryText(query, 'caseId');
  const sort = queryOption(query, 'sort', ['newest', 'oldest']) ?? 'newest';

  if (type && evidenceType && type !== evidenceType) {
    throw new AppError('Gunakan salah satu saja: query type atau evidenceType.', 400);
  }

  if (search) filter.evidenceName = contains(search);
  if (status) filter.status = status;
  if (type || evidenceType) filter.evidenceType = type || evidenceType;
  if (caseId) filter.caseId = parseObjectId(caseId, 'Query caseId');

  return { filter, sort: { collectionDate: sort === 'oldest' ? 1 : -1 } };
}
