import { INVESTIGATOR_STATUSES } from '../utils/constants.js';
import {
  email,
  escapeRegex,
  oneOf,
  queryOption,
  queryText,
  text,
  validateBody
} from './common.js';

const rules = {
  investigatorId: text({ required: true, max: 50 }),
  name: text({ required: true, max: 100 }),
  email: email({ required: true }),
  role: text({ required: true, max: 100 }),
  department: text({ required: true, max: 100 }),
  status: oneOf(INVESTIGATOR_STATUSES)
};

export const validateCreateInvestigator = (body) =>
  validateBody(body, rules, { label: 'data investigator' });

export const validateUpdateInvestigator = (body) =>
  validateBody(body, rules, { partial: true, label: 'data investigator' });

export function parseInvestigatorQuery(query) {
  const filter = {};
  const status = queryOption(query, 'status', INVESTIGATOR_STATUSES);
  const role = queryText(query, 'role');
  const sort = queryOption(query, 'sort', ['name_asc', 'name_desc']) ?? 'name_asc';

  if (status) filter.status = status;
  // Pencocokan role tidak membedakan huruf besar/kecil
  if (role) filter.role = { $regex: `^${escapeRegex(role)}$`, $options: 'i' };

  return { filter, sort: { name: sort === 'name_desc' ? -1 : 1 } };
}
