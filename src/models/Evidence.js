import mongoose from 'mongoose';
import { EVIDENCE_STATUSES, EVIDENCE_TYPES } from '../utils/constants.js';

const evidenceSchema = new mongoose.Schema(
  {
    evidenceId: { type: String, required: true, unique: true, trim: true },
    caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    evidenceName: { type: String, required: true, trim: true },
    evidenceType: { type: String, required: true, enum: EVIDENCE_TYPES },
    fileName: { type: String, required: true, trim: true },
    fileSize: { type: Number, min: 0 },
    hashValue: { type: String, required: true, trim: true, lowercase: true, match: /^[a-f\d]{64}$/ },
    collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Investigator', required: true, index: true },
    collectionDate: { type: Date, default: Date.now },
    status: { type: String, enum: EVIDENCE_STATUSES, default: 'Registered' }
  },
  { versionKey: false }
);

export default mongoose.model('Evidence', evidenceSchema);
