import mongoose from 'mongoose';

const billSchema = new mongoose.Schema({
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  month: { type: String, required: true },
  electricityIndex: { type: Number, required: true },
  waterIndex: { type: Number, required: true },
  electricityPrice: { type: Number, default: 3500 },
  waterPrice: { type: Number, default: 15000 },
  roomPrice: { type: Number, required: true },
  total: { type: Number, required: true },
  status: { type: String, enum: ['chua-thanh-toan', 'da-thanh-toan'], default: 'chua-thanh-toan' },
}, { timestamps: true });

export default mongoose.model('Bill', billSchema);
