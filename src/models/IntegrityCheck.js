import mongoose from 'mongoose';
import { appendOnly } from '../utils/appendOnly.js';
import { VERIFICATION_STATUSES } from '../utils/constants.js';

const integrityCheckSchema = new mongoose.Schema(
  {
    evidenceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Evidence', required: true },
    originalHash: { type: String, required: true, lowercase: true },
    currentHash: { type: String, required: true, lowercase: true },
    algorithm: { type: String, default: 'SHA-256' },
    verificationStatus: { type: String, required: true, enum: VERIFICATION_STATUSES },
    verificationDate: { type: Date, default: Date.now }
  },
  { versionKey: false }
);

integrityCheckSchema.index({ evidenceId: 1, verificationDate: 1 });
integrityCheckSchema.plugin(appendOnly, { name: 'IntegrityCheck' });

export default mongoose.model('IntegrityCheck', integrityCheckSchema);
