import mongoose from 'mongoose';

const DATABASE_UNREACHABLE = [
  'MongooseServerSelectionError',
  'MongoServerSelectionError',
  'MongoNetworkError',
  'MongoNetworkTimeoutError',
  'MongoNotConnectedError',
  'MongoTopologyClosedError'
];

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  // Body JSON yang malformed dari express.json().
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      success: false,
      message: 'Format JSON tidak valid. Periksa kembali request body.'
    });
  }

  // Jika MongoDB tidak dapat dijangkau, berikan status service unavailable.
  if (DATABASE_UNREACHABLE.includes(error?.name)) {
    console.error('[DATABASE ERROR]', error.message);
    return res.status(503).json({
      success: false,
      message: 'Database MongoDB tidak dapat dijangkau. Periksa koneksi dan konfigurasi MONGODB_URI.'
    });
  }

  // Nilai unik (caseId, evidenceId, investigatorId, email) sudah terdaftar.
  if (error?.code === 11000) {
    const field = Object.keys(error.keyValue ?? {})[0] ?? 'field unik';
    return res.status(409).json({
      success: false,
      message: `Data dengan ${field} tersebut sudah terdaftar.`
    });
  }

  // Lapisan pengaman jika ada data tidak valid yang lolos dari validator.
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      message: 'Validasi data gagal.'
    });
  }

  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode
    : error.status >= 400 && error.status < 500 ? error.status
      : 500;
  const message = statusCode >= 500
    ? 'Terjadi kesalahan pada server.'
    : error.message;

  if (statusCode >= 500) {
    console.error('[SERVER ERROR]', error);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(error.details ? { details: error.details } : {})
  });
}
