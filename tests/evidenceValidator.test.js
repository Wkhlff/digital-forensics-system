import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEvidenceQuery, validateCreateEvidence } from '../src/validators/evidenceValidator.js';
import { validateVerifyIntegrity } from '../src/validators/integrityValidator.js';

const ID = 'a'.repeat(24);
const HASH = 'AB'.repeat(32);
const valid = {
  evidenceId: 'EVD-001',
  caseId: ID,
  evidenceName: 'Image Disk',
  evidenceType: 'disk image',
  fileName: 'disk.E01',
  hashValue: HASH,
  collectedBy: ID
};

test('validateCreateEvidence menormalkan jenis dan hash', () => {
  const result = validateCreateEvidence(valid);

  assert.equal(result.evidenceType, 'Disk Image');
  assert.equal(result.hashValue, HASH.toLowerCase());
});

test('validateCreateEvidence menolak hash yang bukan SHA-256', () => {
  assert.throws(() => validateCreateEvidence({ ...valid, hashValue: 'abc' }), { statusCode: 400 });
});

test('validateCreateEvidence menolak fileSize berupa teks', () => {
  assert.throws(() => validateCreateEvidence({ ...valid, fileSize: '100' }), { statusCode: 400 });
});

test('parseEvidenceQuery menolak caseId yang tidak valid', () => {
  assert.throws(() => parseEvidenceQuery({ caseId: 'abc' }), { statusCode: 400 });
});

test('validateVerifyIntegrity menolak hasil verifikasi dari klien', () => {
  assert.throws(
    () => validateVerifyIntegrity({ evidenceId: ID, currentHash: HASH, verificationStatus: 'Match' }),
    { statusCode: 400 }
  );
});
