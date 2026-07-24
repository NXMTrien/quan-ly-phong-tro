import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  idCard: { type: String, required: true },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  moveInDate: { type: Date, required: true },
  status: { type: String, enum: ['dang-thue', 'da-roi'], default: 'dang-thue' },
}, { timestamps: true });

export default mongoose.model('Tenant', tenantSchema);
