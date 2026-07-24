import Tenant from '../models/Tenant.js';

export const getTenants = async (req, res) => {
  const tenants = await Tenant.find().populate('roomId');
  res.json(tenants);
};

export const createTenant = async (req, res) => {
  const tenant = await Tenant.create(req.body);
  res.status(201).json(tenant);
};

export const updateTenant = async (req, res) => {
  const tenant = await Tenant.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(tenant);
};

export const deleteTenant = async (req, res) => {
  await Tenant.findByIdAndDelete(req.params.id);
  res.json({ message: 'Xoá khách thuê thành công' });
};
