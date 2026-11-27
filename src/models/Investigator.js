import mongoose from 'mongoose';
import { INVESTIGATOR_STATUSES } from '../utils/constants.js';

const investigatorSchema = new mongoose.Schema(
  {
    investigatorId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    role: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    status: { type: String, enum: INVESTIGATOR_STATUSES, default: 'Active' }
  },
  { versionKey: false }
);

export default mongoose.model('Investigator', investigatorSchema);
