import { CUSTODY_ACTIONS } from '../utils/constants.js';
import {
  isoDate,
  objectId,
  oneOf,
  parseObjectId,
  queryOption,
  queryText,
  text,
  validateBody
} from './common.js';

const rules = {
  evidenceId: objectId({ required: true }),
  action: oneOf(CUSTODY_ACTIONS, { required: true }),
  performedBy: objectId({ required: true }),
  timestamp: isoDate(),
  notes: text({ max: 2000, nullable: true })
};

export const validateCreateCustodyLog = (body) =>
  validateBody(body, rules, { label: 'data Chain of Custody' });

export function parseCustodyQuery(query) {
  const filter = {};
  const performedBy = queryText(query, 'performedBy');
  const sort = queryOption(query, 'sort', ['newest', 'oldest', 'desc', 'asc']) ?? 'newest';

  if (performedBy) filter.performedBy = parseObjectId(performedBy, 'Query performedBy');

  const direction = sort === 'oldest' || sort === 'asc' ? 1 : -1;
  return { filter, sort: { timestamp: direction, _id: direction } };
}
