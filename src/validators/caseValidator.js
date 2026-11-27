import { CASE_PRIORITIES, CASE_STATUSES } from '../utils/constants.js';
import { contains, objectId, oneOf, queryOption, queryText, text, validateBody } from './common.js';

const rules = {
  caseId: text({ required: true, max: 50 }),
  caseName: text({ required: true }),
  description: text({ max: 2000, nullable: true }),
  investigatorId: objectId({ nullable: true }),
  priority: oneOf(CASE_PRIORITIES),
  status: oneOf(CASE_STATUSES)
};

/** Validasi body untuk POST (create) dan PUT (replace). */
export const validateCreateCase = (body) => validateBody(body, rules, { label: 'data kasus' });

/** Validasi body untuk PATCH (update sebagian field). */
export const validateUpdateCase = (body) =>
  validateBody(body, rules, { partial: true, label: 'data kasus' });

export function parseCaseQuery(query) {
  const filter = {};
  const search = queryText(query, 'search') ?? queryText(query, 'q');
  const status = queryOption(query, 'status', CASE_STATUSES);
  const priority = queryOption(query, 'priority', CASE_PRIORITIES);
  const sort = queryOption(query, 'sort', ['newest', 'oldest']) ?? 'newest';

  if (search) filter.caseName = contains(search);
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  return { filter, sort: { createdAt: sort === 'oldest' ? 1 : -1 } };
}
