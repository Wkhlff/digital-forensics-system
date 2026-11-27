import { AppError } from './AppError.js';

/** Mengambil dokumen berdasarkan _id, atau melempar 404 jika tidak terdaftar. */
export async function findOrFail(Model, id, message) {
  const document = await Model.findById(id);
  if (!document) {
    throw new AppError(message, 404);
  }
  return document;
}
