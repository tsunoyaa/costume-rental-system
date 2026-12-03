import React, { useState, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, login } = useContext(AuthContext);
  const [form, setForm] = useState({
    fullName: user.fullName,
    phone: user.phone,
    address: user.address || '',
    customerType: user.customerType || 'Cá nhân'
  });

  const handleUpdate = async (e) => {
    e.preventDefault();
    const { data } = await api.put('/auth/profile', form);
    login(data);
    alert('Cập nhật thông tin thành công!');
  };

  return (
    <div className="container" style={{ maxWidth: '550px' }}>
      <div className="card p-4 shadow-sm">
        <h4 className="mb-3">Quản Lý Thông Tin Cá Nhân</h4>
        <form onSubmit={handleUpdate}>
          <div className="mb-2">
            <label className="form-label">Email (Không thể thay đổi)</label>
            <input type="text" className="form-control" value={user.email} disabled />
          </div>
          <div className="mb-2">
            <label className="form-label">Họ tên / Tên tổ chức</label>
            <input type="text" className="form-control" value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div className="mb-2">
            <label className="form-label">Số điện thoại</label>
            <input type="text" className="form-control" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="mb-2">
            <label className="form-label">Địa chỉ</label>
            <input type="text" className="form-control" value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <button className="btn btn-primary mt-2">Lưu thay đổi</button>
        </form>
      </div>
    </div>
  );
}
