import mongoose from 'mongoose';
import { CASE_PRIORITIES, CASE_STATUSES } from '../utils/constants.js';

const caseSchema = new mongoose.Schema(
  {
    caseId: { type: String, required: true, unique: true, trim: true },
    caseName: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    investigatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Investigator', index: true },
    priority: { type: String, enum: CASE_PRIORITIES, default: 'Medium' },
    status: { type: String, enum: CASE_STATUSES, default: 'Open' },
    createdAt: { type: Date, default: Date.now, immutable: true }
  },
  { versionKey: false }
);

export default mongoose.model('Case', caseSchema);
