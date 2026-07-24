import { useEffect, useMemo, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'https://quanly-phongtro.trien.click/api';

const roomTypeMap = {
  'phong-tro': 'Phòng trọ',
  'can-ho': 'Căn hộ',
};

const roomStatusMap = {
  trong: 'Trống',
  'dang-thue': 'Đang thuê',
  'dang-sua': 'Đang sửa',
};

const tenantStatusMap = {
  'dang-thue': 'Đang thuê',
  'da-roi': 'Đã rời',
};

const billStatusMap = {
  'chua-thanh-toan': 'Chưa thanh toán',
  'da-thanh-toan': 'Đã thanh toán',
};

const emptyRoomForm = {
  roomNumber: '',
  type: 'phong-tro',
  price: 0,
  deposit: 0,
  status: 'trong',
  note: '',
};

const emptyTenantForm = {
  fullName: '',
  phone: '',
  idCard: '',
  roomId: '',
  moveInDate: new Date().toISOString().slice(0, 10),
  status: 'dang-thue',
};

const emptyBillForm = {
  roomId: '',
  month: new Date().toISOString().slice(0, 7),
  electricityIndex: 0,
  waterIndex: 0,
  electricityPrice: 3500,
  waterPrice: 15000,
  roomPrice: 0,
  total: 0,
  status: 'chua-thanh-toan',
};

function formatMoney(value) {
  if (!value && value !== 0) return '—';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
}

function calculateBillTotal(nextBill) {
  return Number(nextBill.roomPrice || 0)
    + Number(nextBill.electricityIndex || 0) * Number(nextBill.electricityPrice || 0)
    + Number(nextBill.waterIndex || 0) * Number(nextBill.waterPrice || 0);
}

export default function App() {
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [bills, setBills] = useState([]);
  const [roomForm, setRoomForm] = useState(emptyRoomForm);
  const [tenantForm, setTenantForm] = useState(emptyTenantForm);
  const [billForm, setBillForm] = useState(emptyBillForm);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [editingTenantId, setEditingTenantId] = useState(null);
  const [editingBillId, setEditingBillId] = useState(null);

  const fetchData = async () => {
    try {
      const [roomsRes, tenantsRes, billsRes] = await Promise.all([
        fetch(`${API}/rooms`),
        fetch(`${API}/tenants`),
        fetch(`${API}/bills`),
      ]);

      const roomsData = await roomsRes.json();
      const tenantsData = await tenantsRes.json();
      const billsData = await billsRes.json();

      setRooms(Array.isArray(roomsData) ? roomsData : []);
      setTenants(Array.isArray(tenantsData) ? tenantsData : []);
      setBills(Array.isArray(billsData) ? billsData : []);
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateBillField = (field, value) => {
    setBillForm((prev) => {
      const next = { ...prev, [field]: value };

      if (field === 'roomId') {
        const selectedRoom = rooms.find((room) => room._id === value);
        if (selectedRoom) {
          next.roomPrice = Number(selectedRoom.price || 0);
        }
      }

      next.total = calculateBillTotal(next);
      return next;
    });
  };

  const stats = useMemo(() => [
    { label: 'Tổng phòng', value: rooms.length },
    { label: 'Khách thuê', value: tenants.length },
    { label: 'Hoá đơn', value: bills.length },
    { label: 'Doanh thu ước tính', value: formatMoney(bills.reduce((sum, bill) => sum + (Number(bill.total) || 0), 0)) },
  ], [rooms.length, tenants.length, bills]);

  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...roomForm,
      price: Number(roomForm.price),
      deposit: Number(roomForm.deposit),
    };

    const url = editingRoomId ? `${API}/rooms/${editingRoomId}` : `${API}/rooms`;
    const method = editingRoomId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setRoomForm(emptyRoomForm);
      setEditingRoomId(null);
      fetchData();
    }
  };

  const handleTenantSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...tenantForm,
      roomId: tenantForm.roomId,
    };

    const url = editingTenantId ? `${API}/tenants/${editingTenantId}` : `${API}/tenants`;
    const method = editingTenantId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setTenantForm(emptyTenantForm);
      setEditingTenantId(null);
      fetchData();
    }
  };

  const handleBillSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...billForm,
      roomId: billForm.roomId,
      roomPrice: Number(billForm.roomPrice),
      electricityIndex: Number(billForm.electricityIndex),
      waterIndex: Number(billForm.waterIndex),
      electricityPrice: Number(billForm.electricityPrice),
      waterPrice: Number(billForm.waterPrice),
      total: Number(billForm.total),
    };

    const url = editingBillId ? `${API}/bills/${editingBillId}` : `${API}/bills`;
    const method = editingBillId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setBillForm(emptyBillForm);
      setEditingBillId(null);
      fetchData();
    }
  };

  const deleteRoom = async (id) => {
    await fetch(`${API}/rooms/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const deleteTenant = async (id) => {
    await fetch(`${API}/tenants/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const deleteBill = async (id) => {
    await fetch(`${API}/bills/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const editRoom = (room) => {
    setRoomForm({
      roomNumber: room.roomNumber,
      type: room.type,
      price: room.price,
      deposit: room.deposit,
      status: room.status,
      note: room.note,
    });
    setEditingRoomId(room._id);
  };

  const editTenant = (tenant) => {
    setTenantForm({
      fullName: tenant.fullName,
      phone: tenant.phone,
      idCard: tenant.idCard,
      roomId: tenant.roomId?._id || tenant.roomId,
      moveInDate: tenant.moveInDate?.slice(0, 10) || '',
      status: tenant.status,
    });
    setEditingTenantId(tenant._id);
  };

  const editBill = (bill) => {
    setBillForm({
      roomId: bill.roomId?._id || bill.roomId,
      month: bill.month,
      electricityIndex: bill.electricityIndex,
      waterIndex: bill.waterIndex,
      electricityPrice: bill.electricityPrice,
      waterPrice: bill.waterPrice,
      roomPrice: bill.roomPrice,
      total: bill.total,
      status: bill.status,
    });
    setEditingBillId(bill._id);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Quản lý phòng trọ / căn hộ</h1>
          <p>Quản lý phòng, khách thuê và hoá đơn điện nước theo API thực tế</p>
        </div>
      </header>

      <section className="stats-grid">
        {stats.map((item) => (
          <div className="stat-card" key={item.label}>
            <div className="stat-value">{item.value}</div>
            <div className="stat-label">{item.label}</div>
          </div>
        ))}
      </section>

      <section className="grid-two">
        <div className="panel">
          <h2>Thêm / sửa phòng</h2>
          <form className="form-grid" onSubmit={handleRoomSubmit}>
            <label className="field">
              <span>1. Số phòng</span>
              <input value={roomForm.roomNumber} onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })} placeholder="Ví dụ: P101" required />
            </label>
            <label className="field">
              <span>2. Loại phòng</span>
              <select value={roomForm.type} onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })}>
                <option value="phong-tro">Phòng trọ</option>
                <option value="can-ho">Căn hộ</option>
              </select>
            </label>
            <label className="field">
              <span>3. Tiền phòng</span>
              <input type="number" value={roomForm.price} onChange={(e) => setRoomForm({ ...roomForm, price: e.target.value })} placeholder="Ví dụ: 4500000" required />
            </label>
            <label className="field">
              <span>4. Tiền cọc</span>
              <input type="number" value={roomForm.deposit} onChange={(e) => setRoomForm({ ...roomForm, deposit: e.target.value })} placeholder="Ví dụ: 1000000" />
            </label>
            <label className="field">
              <span>5. Trạng thái</span>
              <select value={roomForm.status} onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}>
                <option value="trong">Trống</option>
                <option value="dang-thue">Đang thuê</option>
                <option value="dang-sua">Đang sửa</option>
              </select>
            </label>
            <label className="field full-width">
              <span>6. Ghi chú</span>
              <textarea value={roomForm.note} onChange={(e) => setRoomForm({ ...roomForm, note: e.target.value })} placeholder="Nhập ghi chú nếu có" />
            </label>
            <div className="button-row">
              <button type="submit">{editingRoomId ? 'Cập nhật phòng' : 'Thêm phòng'}</button>
              {editingRoomId && <button type="button" className="secondary" onClick={() => { setEditingRoomId(null); setRoomForm(emptyRoomForm); }}>Huỷ</button>}
            </div>
          </form>

          <table>
            <thead>
              <tr>
                <th>Phòng</th>
                <th>Loại</th>
                <th>Giá</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
                <tr key={room._id}>
                  <td>{room.roomNumber}</td>
                  <td>{roomTypeMap[room.type] || room.type}</td>
                  <td>{formatMoney(room.price)}</td>
                  <td>{roomStatusMap[room.status] || room.status}</td>
                  <td>
                    <button type="button" onClick={() => editRoom(room)}>Sửa</button>
                    <button type="button" className="danger" onClick={() => deleteRoom(room._id)}>Xoá</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <h2>Thêm / sửa khách thuê</h2>
          <form className="form-grid" onSubmit={handleTenantSubmit}>
            <label className="field">
              <span>1. Họ tên khách thuê</span>
              <input value={tenantForm.fullName} onChange={(e) => setTenantForm({ ...tenantForm, fullName: e.target.value })} placeholder="Ví dụ: Nguyễn Văn A" required />
            </label>
            <label className="field">
              <span>2. Số điện thoại</span>
              <input value={tenantForm.phone} onChange={(e) => setTenantForm({ ...tenantForm, phone: e.target.value })} placeholder="Ví dụ: 0901234567" required />
            </label>
            <label className="field">
              <span>3. CMND/CCCD</span>
              <input value={tenantForm.idCard} onChange={(e) => setTenantForm({ ...tenantForm, idCard: e.target.value })} placeholder="Ví dụ: 123456789" required />
            </label>
            <label className="field">
              <span>4. Chọn phòng</span>
              <select value={tenantForm.roomId} onChange={(e) => setTenantForm({ ...tenantForm, roomId: e.target.value })} required>
                <option value="">Chọn phòng</option>
                {rooms.map((room) => (
                  <option key={room._id} value={room._id}>{room.roomNumber}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>5. Ngày vào ở</span>
              <input type="date" value={tenantForm.moveInDate} onChange={(e) => setTenantForm({ ...tenantForm, moveInDate: e.target.value })} required />
            </label>
            <label className="field">
              <span>6. Trạng thái</span>
              <select value={tenantForm.status} onChange={(e) => setTenantForm({ ...tenantForm, status: e.target.value })}>
                <option value="dang-thue">Đang thuê</option>
                <option value="da-roi">Đã rời</option>
              </select>
            </label>
            <div className="button-row">
              <button type="submit">{editingTenantId ? 'Cập nhật khách' : 'Thêm khách'}</button>
              {editingTenantId && <button type="button" className="secondary" onClick={() => { setEditingTenantId(null); setTenantForm(emptyTenantForm); }}>Huỷ</button>}
            </div>
          </form>

          <table>
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Phone</th>
                <th>Phòng</th>
                <th>Ngày vào</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((tenant) => (
                <tr key={tenant._id}>
                  <td>{tenant.fullName}</td>
                  <td>{tenant.phone}</td>
                  <td>{tenant.roomId?.roomNumber || tenant.roomId}</td>
                  <td>{tenant.moveInDate?.slice(0, 10)}</td>
                  <td>
                    <button type="button" onClick={() => editTenant(tenant)}>Sửa</button>
                    <button type="button" className="danger" onClick={() => deleteTenant(tenant._id)}>Xoá</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel panel-bill">
        <h2>Thêm / sửa hoá đơn điện nước</h2>
        <form className="form-grid" onSubmit={handleBillSubmit}>
          <label className="field">
            <span>1. Chọn phòng</span>
            <select value={billForm.roomId} onChange={(e) => updateBillField('roomId', e.target.value)} required>
              <option value="">Chọn phòng</option>
              {rooms.map((room) => (
                <option key={room._id} value={room._id}>{room.roomNumber}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>2. Tháng</span>
            <input type="month" value={billForm.month} onChange={(e) => updateBillField('month', e.target.value)} required />
          </label>
          <label className="field">
            <span>3. Chỉ số điện</span>
            <input type="number" value={billForm.electricityIndex} onChange={(e) => updateBillField('electricityIndex', e.target.value)} placeholder="Ví dụ: 150" required />
          </label>
          <label className="field">
            <span>4. Chỉ số nước</span>
            <input type="number" value={billForm.waterIndex} onChange={(e) => updateBillField('waterIndex', e.target.value)} placeholder="Ví dụ: 40" required />
          </label>
          <label className="field">
            <span>5. Đơn giá điện</span>
            <input type="number" value={billForm.electricityPrice} onChange={(e) => updateBillField('electricityPrice', e.target.value)} placeholder="Ví dụ: 3500" required />
          </label>
          <label className="field">
            <span>6. Đơn giá nước</span>
            <input type="number" value={billForm.waterPrice} onChange={(e) => updateBillField('waterPrice', e.target.value)} placeholder="Ví dụ: 15000" required />
          </label>
          <label className="field">
            <span>7. Tiền phòng</span>
            <input type="number" value={billForm.roomPrice} readOnly placeholder="Sẽ tự động lấy theo phòng đã chọn" required />
          </label>
          <label className="field">
            <span>8. Tổng tiền</span>
            <input type="number" value={billForm.total} readOnly placeholder="Tổng tiền sẽ tự tính" required />
          </label>
          <label className="field">
            <span>9. Trạng thái</span>
            <select value={billForm.status} onChange={(e) => updateBillField('status', e.target.value)}>
              <option value="chua-thanh-toan">Chưa thanh toán</option>
              <option value="da-thanh-toan">Đã thanh toán</option>
            </select>
          </label>
          <div className="button-row">
            <button type="submit">{editingBillId ? 'Cập nhật hoá đơn' : 'Thêm hoá đơn'}</button>
            {editingBillId && <button type="button" className="secondary" onClick={() => { setEditingBillId(null); setBillForm(emptyBillForm); }}>Huỷ</button>}
          </div>
        </form>

        <table>
          <thead>
            <tr>
              <th>Phòng</th>
              <th>Tháng</th>
              <th>Điện</th>
              <th>Nước</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => (
              <tr key={bill._id}>
                <td>{bill.roomId?.roomNumber || bill.roomId}</td>
                <td>{bill.month}</td>
                <td>{bill.electricityIndex}</td>
                <td>{bill.waterIndex}</td>
                <td>{formatMoney(bill.total)}</td>
                <td>{billStatusMap[bill.status] || bill.status}</td>
                <td>
                  <button type="button" onClick={() => editBill(bill)}>Sửa</button>
                  <button type="button" className="danger" onClick={() => deleteBill(bill._id)}>Xoá</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
