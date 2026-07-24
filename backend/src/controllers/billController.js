import Bill from '../models/Bill.js';

export const getBills = async (req, res) => {
  const bills = await Bill.find().populate('roomId');
  res.json(bills);
};

export const createBill = async (req, res) => {
  const bill = await Bill.create(req.body);
  res.status(201).json(bill);
};

export const updateBill = async (req, res) => {
  const bill = await Bill.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(bill);
};

export const deleteBill = async (req, res) => {
  await Bill.findByIdAndDelete(req.params.id);
  res.json({ message: 'Xoá hoá đơn thành công' });
};
