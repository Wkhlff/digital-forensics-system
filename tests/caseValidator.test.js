import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseCaseQuery,
  validateCreateCase,
  validateUpdateCase
} from '../src/validators/caseValidator.js';

test('validateCreateCase menerima data valid dan merapikan nilainya', () => {
  const result = validateCreateCase({ caseId: ' CASE-001 ', caseName: ' Kebocoran Data ', priority: 'high' });

  assert.deepEqual(result, { caseId: 'CASE-001', caseName: 'Kebocoran Data', priority: 'High' });
});

test('validateCreateCase menolak data tanpa field wajib', () => {
  assert.throws(() => validateCreateCase({ caseName: 'Tanpa ID' }), { statusCode: 400 });
});

test('validateCreateCase menolak field yang tidak dikenal', () => {
  assert.throws(
    () => validateCreateCase({ caseId: 'C', caseName: 'N', createdAt: '2000-01-01' }),
    { statusCode: 400 }
  );
});

test('validateUpdateCase hanya mengembalikan field yang dikirim', () => {
  assert.deepEqual(validateUpdateCase({ status: 'closed' }), { status: 'Closed' });
});

test('validateUpdateCase menolak body kosong', () => {
  assert.throws(() => validateUpdateCase({}), { statusCode: 400 });
});

test('parseCaseQuery meng-escape karakter regex pada pencarian', () => {
  assert.equal(parseCaseQuery({ search: 'a.b' }).filter.caseName.$regex, 'a\\.b');
});
