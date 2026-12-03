import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { cart } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm mb-4">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          COSTUME RENTAL
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">Kho Trang Phục</Link>
            </li>
            {user && user.role === 'customer' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/cart">
                    Giỏ Thuê <span className="badge bg-warning text-dark">{cart.length}</span>
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/my-orders">Đơn Thuê Của Tôi</Link>
                </li>
              </>
            )}
            {user && user.role === 'staff' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-warning fw-semibold" to="/admin">Thống Kê</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-warning fw-semibold" to="/admin/orders">Xử Lý Đơn Thuê</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-warning fw-semibold" to="/admin/costumes">Quản Lý Trang Phục</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-warning fw-semibold" to="/admin/users-chat">Khách Hàng & CSKH</Link>
                </li>
              </>
            )}
          </ul>

          <div className="d-flex align-items-center">
            {user ? (
              <>
                <NotificationBell />
                <Link to="/profile" className="text-white text-decoration-none me-3 small">
                  Xin chào, <strong>{user.fullName}</strong>
                </Link>
                <button onClick={handleLogout} className="btn btn-outline-danger btn-sm">Đăng xuất</button>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">Đăng nhập / Đăng ký</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
