import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`, 404));
}
