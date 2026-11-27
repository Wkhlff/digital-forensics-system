import { AppError } from './AppError.js';

const BLOCKED_QUERY_OPERATIONS = [
  'updateOne',
  'updateMany',
  'findOneAndUpdate',
  'findOneAndReplace',
  'replaceOne',
  'deleteOne',
  'deleteMany',
  'findOneAndDelete'
];

/**
 * Plugin Mongoose: data hanya boleh ditambah, tidak boleh diubah atau dihapus lewat model.
 * Tidak melindungi dari akses langsung ke database di luar aplikasi.
 */
export function appendOnly(schema, { name }) {
  const reject = () => {
    throw new AppError(`${name} bersifat append-only dan tidak boleh diubah atau dihapus.`, 409);
  };

  schema.pre(BLOCKED_QUERY_OPERATIONS, { document: false, query: true }, reject);
  schema.pre(['updateOne', 'deleteOne'], { document: true, query: false }, reject);
  schema.pre('save', function blockResave() {
    if (!this.isNew) reject();
  });
  schema.pre('bulkWrite', reject);
}
