import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  type: { type: String, enum: ['phong-tro', 'can-ho'], required: true },
  price: { type: Number, required: true },
  deposit: { type: Number, default: 0 },
  status: { type: String, enum: ['trong', 'dang-thue', 'dang-sua'], default: 'trong' },
  note: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Room', roomSchema);
