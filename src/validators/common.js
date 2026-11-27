import { AppError } from '../utils/AppError.js';

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;
const SHA256_PATTERN = /^[a-f\d]{64}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;

// Setiap aturan mengembalikan { value } jika valid, atau { error } jika tidak.
const rule = (parse, options = {}) => ({ parse, required: false, nullable: false, ...options });

export const text = ({ max = 200, ...options } = {}) =>
  rule((value, field) => {
    const trimmed = typeof value === 'string' ? value.trim() : null;
    const minimum = options.required ? 1 : 0;
    if (trimmed === null || trimmed.length < minimum || trimmed.length > max) {
      return { error: `${field} harus berupa teks dengan panjang ${minimum} sampai ${max} karakter.` };
    }
    return { value: trimmed };
  }, options);

export const email = (options) =>
  rule((value, field) =>
    typeof value === 'string' && EMAIL_PATTERN.test(value.trim())
      ? { value: value.trim().toLowerCase() }
      : { error: `${field} harus berupa alamat email yang valid.` }, options);

export const oneOf = (values, options) =>
  rule((value, field) => {
    const match = matchOption(values, value);
    return match ? { value: match } : { error: `${field} harus salah satu dari: ${values.join(', ')}.` };
  }, options);

export const objectId = (options) =>
  rule((value, field) =>
    typeof value === 'string' && OBJECT_ID_PATTERN.test(value)
      ? { value }
      : { error: `${field} harus berupa ObjectId MongoDB 24 karakter hexadecimal.` }, options);

export const sha256 = (options) =>
  rule((value, field) =>
    typeof value === 'string' && SHA256_PATTERN.test(value.trim())
      ? { value: value.trim().toLowerCase() }
      : { error: `${field} harus berupa SHA-256 (64 karakter hexadecimal).` }, options);

export const byteSize = (options) =>
  rule((value, field) =>
    Number.isSafeInteger(value) && value >= 0
      ? { value }
      : { error: `${field} harus berupa angka bulat 0 atau lebih (byte).` }, options);

export const isoDate = (options) =>
  rule((value, field) =>
    typeof value === 'string' && DATE_PATTERN.test(value) && !Number.isNaN(Date.parse(value))
      ? { value: new Date(value) }
      : { error: `${field} harus berupa tanggal format ISO, misalnya 2026-11-20T09:00:00Z.` }, options);

/** Pencocokan nilai pilihan tanpa membedakan huruf besar/kecil. */
export function matchOption(values, value) {
  if (typeof value !== 'string') return null;
  return values.find((item) => item.toLowerCase() === value.trim().toLowerCase()) ?? null;
}

/**
 * Validasi request body berdasarkan daftar aturan.
 * partial = false untuk POST dan PUT (field wajib harus ada), true untuk PATCH.
 */
export function validateBody(body, rules, { partial = false, label = 'data' } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Request body harus berupa JSON object.', 400);
  }

  const fields = Object.keys(body);
  const unknownFields = fields.filter((field) => !Object.hasOwn(rules, field));
  if (unknownFields.length > 0) {
    throw new AppError(`Field tidak dikenal: ${unknownFields.join(', ')}.`, 400);
  }

  if (partial && fields.length === 0) {
    throw new AppError('Request body tidak boleh kosong.', 400);
  }

  const errors = [];
  const data = {};

  for (const [field, { parse, required, nullable }] of Object.entries(rules)) {
    const value = body[field];

    if (value === undefined) {
      if (required && !partial) errors.push(`${field} wajib diisi.`);
      continue;
    }

    if (value === null && nullable) {
      data[field] = null;
      continue;
    }

    const result = parse(value, field);
    if (result.error) errors.push(result.error);
    else data[field] = result.value;
  }

  if (errors.length > 0) {
    throw new AppError(`Validasi ${label} gagal.`, 400, errors);
  }

  return data;
}

export function parseObjectId(value, name = 'ID') {
  if (typeof value !== 'string' || !OBJECT_ID_PATTERN.test(value)) {
    throw new AppError(`${name} tidak valid. Gunakan ObjectId MongoDB 24 karakter hexadecimal.`, 400);
  }
  return value;
}

/** Query parameter teks; nilai kosong dianggap tidak diisi. */
export function queryText(query, name) {
  const value = query[name];
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || value.trim().length > 80) {
    throw new AppError(`Query ${name} harus berupa satu nilai teks maksimal 80 karakter.`, 400);
  }
  return value.trim() || undefined;
}

export function queryOption(query, name, values) {
  const value = queryText(query, name);
  if (value === undefined) return undefined;
  const match = matchOption(values, value);
  if (!match) {
    throw new AppError(`Query ${name} hanya menerima: ${values.join(', ')}.`, 400);
  }
  return match;
}

/** Escape karakter khusus agar input pencarian tidak diperlakukan sebagai regex bebas. */
export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const contains = (value) => ({ $regex: escapeRegex(value), $options: 'i' });
