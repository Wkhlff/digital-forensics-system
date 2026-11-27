import { objectId, sha256, validateBody } from './common.js';

// originalHash dan verificationStatus ditentukan server, sehingga tidak diterima dari klien.
const rules = {
  evidenceId: objectId({ required: true }),
  currentHash: sha256({ required: true })
};

export const validateVerifyIntegrity = (body) =>
  validateBody(body, rules, { label: 'data verifikasi integritas' });
