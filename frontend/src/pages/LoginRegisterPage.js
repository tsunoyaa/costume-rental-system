import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function LoginRegisterPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phone: '', address: '', customerType: 'Cá nhân'
  });
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const { data } = await api.post(endpoint, form);
      login(data);
      navigate(data.role === 'staff' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '480px' }}>
      <div className="card shadow-sm p-4">
        <h4 className="text-center mb-3">{isRegister ? 'Đăng Ký Tài Khoản' : 'Đăng Nhập Hệ Thống'}</h4>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="mb-2">
                <label className="form-label">Họ tên / Tên CLB, Tổ chức</label>
                <input type="text" className="form-control" required
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </div>
              <div className="mb-2">
                <label className="form-label">Đối tượng khách hàng</label>
                <select className="form-select" onChange={(e) => setForm({ ...form, customerType: e.target.value })}>
                  <option value="Cá nhân">Cá nhân</option>
                  <option value="Câu lạc bộ">Câu lạc bộ</option>
                  <option value="Đội nhóm">Đội nhóm</option>
                  <option value="Tổ chức">Tổ chức</option>
                </select>
              </div>
              <div className="mb-2">
                <label className="form-label">Số điện thoại</label>
                <input type="text" className="form-control" required
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="mb-2">
                <label className="form-label">Địa chỉ</label>
                <input type="text" className="form-control"
                  onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
            </>
          )}
          <div className="mb-2">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" required
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="mb-3">
            <label className="form-label">Mật khẩu</label>
            <input type="password" className="form-control" required
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary w-100">
            {isRegister ? 'Đăng ký' : 'Đăng nhập'}
          </button>
        </form>
        <div className="text-center mt-3">
          <button className="btn btn-link btn-sm" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký ngay'}
          </button>
        </div>
      </div>
    </div>
  );
}
