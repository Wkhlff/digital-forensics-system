import mongoose from 'mongoose';
import { appendOnly } from '../utils/appendOnly.js';
import { CUSTODY_ACTIONS } from '../utils/constants.js';

const custodyLogSchema = new mongoose.Schema(
  {
    evidenceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Evidence', required: true },
    action: { type: String, required: true, enum: CUSTODY_ACTIONS },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Investigator', required: true, index: true },
    timestamp: { type: Date, default: Date.now },
    notes: { type: String, trim: true }
  },
  { versionKey: false }
);

custodyLogSchema.index({ evidenceId: 1, timestamp: 1 });
custodyLogSchema.index({ timestamp: 1 });
custodyLogSchema.plugin(appendOnly, { name: 'CustodyLog' });

export default mongoose.model('CustodyLog', custodyLogSchema);
